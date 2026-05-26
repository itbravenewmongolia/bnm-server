import { NextFunction, Router } from "express";
import Joi from "joi";
import { validate } from "../../../../middlewares/validate.middleware";
import { Request, Response } from "../../../../middlewares/user-auth";
import { TourBooking } from "../../../../model/TourBooking";
import { ITour, Tour } from "../../../../model/Tour";
import { IApi } from "../../../pub/documentation/get-apis";
import { sendEmail } from "../../../../utils/ses/mailer";
import { sendResendEmail } from "../../../../utils/resend/mailer";

enum DAYS {
  ShortEscape = "ShortEscape",
  ClassicJourney = "ClassicJourney",
  DeepImmersion = "DeepImmersion",
  FullAdventure = "FullAdventure",
  NotSureYet = "NotSureYet",
}

enum MONTHS {
  May = "May",
  June = "June",
  July = "July",
  August = "August",
  September = "September",
  October = "October",
  NotSureYet = "NotSureYet",
}

enum TRAVELERS {
  Solo = "Solo",
  Couple = "Couple",
  SmallGroup = "SmallGroup",
  SmallGorup = "SmallGorup",
  LargeGroup = "LargeGroup",
}

const schema = Joi.object({
  tourMonth: Joi.string().valid(...Object.values(MONTHS)).required(),
  days: Joi.string().valid(...Object.values(DAYS)).required(),
  tourTags: Joi.array().items(
    Joi.string().optional().allow(null, "")
  ).optional().allow(null),
  travelers: Joi.string().valid(...Object.values(TRAVELERS)).required(),
  name: Joi.string().max(200).required(),
  email: Joi.string().email().required(),
  whatsApp: Joi.string().max(100).optional().allow(null, ""),
});

type IBody = {
  tourMonth: MONTHS;
  days: DAYS;
  tourTags?: string[] | null;
  travelers: TRAVELERS;
  name: string;
  email: string;
  whatsApp?: string | null;
};

type SuggestedTour = {
  _id: ITour["_id"];
  name: string;
  description?: string;
  duration?: string;
  date?: string;
  type?: string;
  priceBasic?: string;
  priceWithGuide?: string;
  priceWithGuideStay?: string;
  priceFullPackage?: string;
  profile?: unknown;
  mainImage?: unknown;
  tourTags: unknown[];
  score: number;
  matchReasons: string[];
};

const DAY_SCORE_MAP: Record<DAYS, { min: number; max: number }> = {
  [DAYS.ShortEscape]: { min: 1, max: 4 },
  [DAYS.ClassicJourney]: { min: 5, max: 7 },
  [DAYS.DeepImmersion]: { min: 8, max: 11 },
  [DAYS.FullAdventure]: { min: 12, max: 99 },
  [DAYS.NotSureYet]: { min: 1, max: 99 },
};

const TRAVELER_KEYWORDS: Record<TRAVELERS, string[]> = {
  [TRAVELERS.Solo]: ["solo", "private", "single"],
  [TRAVELERS.Couple]: ["couple", "honeymoon", "romantic", "private"],
  [TRAVELERS.SmallGroup]: ["group", "family", "friends", "private", "custom"],
  [TRAVELERS.SmallGorup]: ["group", "family", "friends", "private", "custom"],
  [TRAVELERS.LargeGroup]: ["group", "expedition", "festival", "team", "custom"],
};

const normalizeStringArray = (values?: (string | null)[] | null) =>
  Array.isArray(values)
    ? values.filter((value): value is string => Boolean(value && value.trim())).map((value) => value.trim())
    : [];

const extractDayNumbers = (duration?: string | null) => {
  if (!duration) {
    return [];
  }

  const matches = duration.match(/\d+/g);
  return matches ? matches.map((value) => Number(value)).filter((value) => !Number.isNaN(value)) : [];
};

const scoreDuration = (duration: string | undefined, selectedDays: DAYS) => {
  if (selectedDays === DAYS.NotSureYet) {
    return {
      score: 1,
      reason: "Duration was flexible.",
    };
  }

  const selectedRange = DAY_SCORE_MAP[selectedDays];
  const numbers = extractDayNumbers(duration);

  if (!numbers.length) {
    return {
      score: 0,
      reason: "",
    };
  }

  const minValue = Math.min(...numbers);
  const maxValue = Math.max(...numbers);
  const overlaps = maxValue >= selectedRange.min && minValue <= selectedRange.max;

  if (overlaps) {
    return {
      score: 4,
      reason: `Matches the ${selectedDays} duration preference.`,
    };
  }

  const closestDistance = Math.min(
    Math.abs(minValue - selectedRange.min),
    Math.abs(maxValue - selectedRange.max)
  );

  if (closestDistance <= 2) {
    return {
      score: 2,
      reason: `Close to the ${selectedDays} duration preference.`,
    };
  }

  return {
    score: 0,
    reason: "",
  };
};

const scoreMonth = (tour: ITour, tourMonth: MONTHS) => {
  if (tourMonth === MONTHS.NotSureYet) {
    return {
      score: 1,
      reason: "Travel month was flexible.",
    };
  }

  const searchableText = [
    tour.date,
    tour.name,
    tour.description,
    tour.pricingOverview,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (searchableText.includes(tourMonth.toLowerCase())) {
    return {
      score: 2,
      reason: `Mentions ${tourMonth} in the travel details.`,
    };
  }

  return {
    score: 0,
    reason: "",
  };
};

const scoreTravelers = (tour: ITour, travelers: TRAVELERS) => {
  const searchableText = [
    tour.name,
    tour.description,
    tour.type,
    ...tour.highlights.map((highlight) => `${highlight.title} ${highlight.description}`),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const hasKeyword = TRAVELER_KEYWORDS[travelers].some((keyword) => searchableText.includes(keyword));

  if (hasKeyword) {
    return {
      score: 1,
      reason: `Looks suitable for ${travelers.toLowerCase()} travelers.`,
    };
  }

  return {
    score: 0,
    reason: "",
  };
};

const scoreTags = (tour: ITour, selectedTags: string[]) => {
  if (!selectedTags.length) {
    return {
      score: 0,
      reason: "",
    };
  }

  const tagIds = (tour.tourTags || []).map((tag) => String((tag as { _id?: string })?._id || tag));
  const matchedCount = selectedTags.filter((tagId) => tagIds.includes(tagId)).length;

  if (!matchedCount) {
    return {
      score: 0,
      reason: "",
    };
  }

  return {
    score: matchedCount * 5,
    reason: `${matchedCount} selected interest tag${matchedCount > 1 ? "s" : ""} matched.`,
  };
};

const buildSuggestions = async ({
  days,
  tourMonth,
  travelers,
  selectedTagIds,
}: {
  days: DAYS;
  tourMonth: MONTHS;
  travelers: TRAVELERS;
  selectedTagIds: string[];
}): Promise<SuggestedTour[]> => {
  const tours = await Tour.find({
    deletedAt: null,
    isActive: true,
  })
    .populate([{
      path: "tourTags",
      model: "TourTag",
    }, {
      path: "profile",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image",
    }])
    .sort({ createdAt: -1 });

  const scoredTours = tours.map((tour) => {
    const tagScore = scoreTags(tour, selectedTagIds);
    const durationScore = scoreDuration(tour.duration, days);
    const monthScore = scoreMonth(tour, tourMonth);
    const travelerScore = scoreTravelers(tour, travelers);

    const matchReasons = [
      tagScore.reason,
      durationScore.reason,
      monthScore.reason,
      travelerScore.reason,
    ].filter(Boolean);

    const score = tagScore.score + durationScore.score + monthScore.score + travelerScore.score;

    return {
      _id: tour._id,
      name: tour.name,
      description: tour.description,
      duration: tour.duration,
      date: tour.date,
      type: tour.type,
      priceBasic: tour.priceBasic,
      priceWithGuide: tour.priceWithGuide,
      priceWithGuideStay: tour.priceWithGuideStay,
      priceFullPackage: tour.priceFullPackage,
      profile: tour.profile,
      mainImage: tour.mainImage,
      tourTags: tour.tourTags as unknown[],
      score,
      matchReasons,
    };
  });

  return scoredTours
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.name.localeCompare(b.name);
    })
    .slice(0, 3);
};

const createTourListHtml = (tours: SuggestedTour[]) => {
  if (!tours.length) {
    return "<p>No matching tours were found.</p>";
  }

  return tours.map((tour) => `
    <div style="margin-bottom:20px;padding:16px;border:1px solid #e5e7eb;border-radius:12px;">
      <h3 style="margin:0 0 8px;font-size:18px;">${tour.name}</h3>
      <p style="margin:0 0 8px;color:#374151;">${tour.description || ""}</p>
      <p style="margin:0 0 8px;"><strong>Duration:</strong> ${tour.duration || "-"}</p>
      <p style="margin:0 0 8px;"><strong>Best time:</strong> ${tour.date || "-"}</p>
      <p style="margin:0;"><strong>Why it matches:</strong> ${tour.matchReasons.join(" ") || "General fit based on your selections."}</p>
    </div>
  `).join("");
};

const escapeHtml = (value?: string | null) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const tourBookV2Router = Router().post(
  "/book",
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        tourMonth,
        days,
        tourTags,
        travelers,
        name,
        email,
        whatsApp,
      } = req.body as IBody;

      const selectedTagIds = normalizeStringArray(tourTags);
      const suggestedTours = await buildSuggestions({
        days,
        tourMonth,
        travelers,
        selectedTagIds,
      });

      const inquiry = await TourBooking.create({
        firstName: name,
        lastName: "",
        phone: whatsApp || "",
        contactInfos: [
          { platFrom: "Email", value: email },
          ...(whatsApp ? [{ platFrom: "WhatsApp", value: whatsApp }] : []),
        ],
        experiences: selectedTagIds,
        travelDays: days,
        travelMonth: tourMonth,
        travelStyle: travelers,
        adultCount:
          travelers === TRAVELERS.Solo
            ? 1
            : travelers === TRAVELERS.Couple
              ? 2
              : travelers === TRAVELERS.SmallGroup || travelers === TRAVELERS.SmallGorup
                ? 4
                : 8,
        childrenCount: 0,
        activities: selectedTagIds.join(", "),
        note: suggestedTours.map((tour) => tour.name).join(", "),
        type: "WEB_TOUR_V2_RECOMMENDATION",
      });

      const internalEmailResult = await sendEmail({
        subject: "New web tour recommendation request",
        data: {
          name,
          email,
          whatsApp,
          selectedMonth: tourMonth,
          selectedDays: days,
          selectedTravelers: travelers,
          selectedTagIds,
          suggestedTours: suggestedTours.map((tour) => ({
            name: tour.name,
            duration: tour.duration,
            date: tour.date,
            matchReasons: tour.matchReasons,
          })),
          inquiryId: String(inquiry._id),
        },
      });

      const customerEmailResult = await sendResendEmail({
        to: email,
        subject: "Your Mongolia tour matches",
        html: `
          <div style="font-family:Arial,sans-serif;color:#111827;line-height:1.6;">
            <h2 style="margin-bottom:8px;">Hi ${escapeHtml(name)}, here are your suggested tours</h2>
            <p style="margin-top:0;">We matched these tours based on your selected month, travel length, traveler type, and interests.</p>
            ${createTourListHtml(suggestedTours)}
          </div>
        `,
      });

      if (!internalEmailResult.ok) {
        console.error("Internal AWS mail failed:", {
          message: internalEmailResult.error.message,
          inquiryId: String(inquiry._id),
        });
      }

      if (!customerEmailResult.ok) {
        console.error("Customer Resend mail failed:", {
          message: customerEmailResult.error.message,
          inquiryId: String(inquiry._id),
          email,
        });
      }

      res.status(200).json({
        inquiry,
        suggestedTours,
        emailStatuses: {
          internal: internalEmailResult.ok,
          customer: customerEmailResult.ok,
        },
      });
    } catch (error) {
      return next(error as Error);
    }
  }
);

export const webTourBookV2: IApi = {
  uri: "/web/tours/v2/book",
  method: "POST",
  body: {
    tourMonth: "May | June | July | August | September | October | NotSureYet",
    days: "ShortEscape | ClassicJourney | DeepImmersion | FullAdventure | NotSureYet",
    tourTags: "string[] | null",
    travelers: "Solo | Couple | SmallGroup | LargeGroup",
    name: "string",
    email: "string",
    whatsApp: "string | null",
  },
  response: {
    inquiry: "ITourBooking",
    suggestedTours: "ITour[]",
    internalEmailSent: "boolean",
    customerEmailSent: "boolean",
  },
  description: "Create a tour recommendation inquiry, suggest matching tours, send internal SES mail, and email the customer via Resend.",
  validations: [],
};
