import { adminApiList } from "../../api/admin";
import { apiAuthChangePassword } from "../../api/auth/change-password";
import { apiAuthLogin } from "../../api/auth/login";
import { apiAuthLogout } from "../../api/auth/logout";
import { apiAuthMe } from "../../api/auth/me";
import { apiAuthRegister } from "../../api/auth/register";
import { apiImageList } from "../../api/image/list";
import { apiImageUpload } from "../../api/image/upload";
import { apiPropertyCreate } from "../../api/property/create";
import { apiPropertyDelete } from "../../api/property/delete";
import { apiPropertyGet } from "../../api/property/get";
import { apiPropertyList } from "../../api/property/list";
import { apiPropertySetActive } from "../../api/property/set-active";
import { apiPropertyUpdate } from "../../api/property/update";
import { apiPropertyTagCreate } from "../../api/property-tag/create";
import { apiPropertyTagDelete } from "../../api/property-tag/delete";
import { apiPropertyTagGet } from "../../api/property-tag/get";
import { apiPropertyTagList } from "../../api/property-tag/list";
import { apiPropertyTagUpdate } from "../../api/property-tag/update";
import { apiUserDelete } from "../../api/user/delete";
import { apiUserGet } from "../../api/user/get";
import { apiUserList } from "../../api/user/list";
import { apiUserUpdate } from "../../api/user/update";
import { apiFoodCreate } from "../../api/food/create";
import { apiFoodDelete } from "../../api/food/delete";
import { apiFoodList } from "../../api/food/list";
import { apiFoodGet } from "../../api/food/get";
import { apiFoodUpdate } from "../../api/food/update";
import { apiTourActivitiesCreate } from "../../api/tour-activities/create";
import { apiTourActivitiesDelete } from "../../api/tour-activities/remove";
import { apiTourActivitiesList } from "../../api/tour-activities/list";
import { apiTourActivitiesGet } from "../../api/tour-activities/get";
import { apiTourActivitiesUpdate } from "../../api/tour-activities/update";
import { apiTourDayCreate } from "../../api/tour-day/create";
import { apiTourDayDelete } from "../../api/tour-day/remove";
import { apiTourDayGet } from "../../api/tour-day/get";
import { apiTourDayList } from "../../api/tour-day/list";
import { apiTourDayUpdate } from "../../api/tour-day/update";
import { appAuthLogin } from "../../app/auth/login";
import { appAuthLogout } from "../../app/auth/logout";
import { appAuthMe } from "../../app/auth/me";
import { appAuthRegister } from "../../app/auth/register";
import { appNotificationGet } from "../../app/notification/get";
import { appNotificationList } from "../../app/notification/list";
import { appPropertyGet } from "../../app/property/get";
import { appPropertyList } from "../../app/property/list";
import { appPropertyMapCluster } from "../../app/property/map-cluster";
import { appPropertyTagGet } from "../../app/property-tag/get";
import { appPropertyTagList } from "../../app/property-tag/list";
import { appWishlistAdd } from "../../app/wishlist/add";
import { appWishlistList } from "../../app/wishlist/list";
import { apiBannerCreate } from "../../api/banner/create";
import { apiBannerDelete } from "../../api/banner/delete";
import { apiBannerGet } from "../../api/banner/get";
import { apiBannerList } from "../../api/banner/list";
import { apiBannerUpdate } from "../../api/banner/update";
import { apiFeatureCreate } from "../../api/feature/create";
import { apiFeatureDelete } from "../../api/feature/delete";
import { apiFeatureGet } from "../../api/feature/get";
import { apiFeatureList } from "../../api/feature/list";
import { apiFeatureUpdate } from "../../api/feature/update";
import { apiBeautifulPlaceCreate } from "../../api/beautiful-place/create";
import { apiBeautifulPlaceDelete } from "../../api/beautiful-place/delete";
import { apiBeautifulPlaceGet } from "../../api/beautiful-place/get";
import { apiBeautifulPlaceList } from "../../api/beautiful-place/list";
import { apiBeautifulPlaceUpdate } from "../../api/beautiful-place/update";
import { apiReferenceCreate } from "../../api/reference/create";
import { apiReferenceDelete } from "../../api/reference/delete";
import { apiReferenceGet } from "../../api/reference/get";
import { apiReferenceList } from "../../api/reference/list";
import { apiReferenceUpdate } from "../../api/reference/update";
import { apiContactCreate } from "../../api/contact/create";
import { apiContactDelete } from "../../api/contact/delete";
import { apiContactGet } from "../../api/contact/get";
import { apiContactList } from "../../api/contact/list";
import { apiContactUpdate } from "../../api/contact/update";
import { webContactCreate } from "../../web/contact/create";
import { appBookingBook } from "../../app/booking/book";
import { appBookingCancel } from "../../app/booking/cancel";
import { appBookingGetPriceDetail } from "../../app/booking/get-price-detail";
import { appBookingGet } from "../../app/booking/get";
import { appBookingList } from "../../app/booking/list";
import { appBookingPay } from "../../app/booking/pay";
import { apiBookingCancelRequests } from "../../api/booking/cancel-requests";
import { apiBookingChangeCancelRequestStatus } from "../../api/booking/change-cancel-request-status";
import { apiBookingGet } from "../../api/booking/get";
import { apiBookingList } from "../../api/booking/list";
import { apiBookingSetCanceled } from "../../api/booking/set-canceled";
import { apiBookingSetPaid } from "../../api/booking/set-paid";
import { webBeautifulPlaceGet } from "../../web/beautiful-place/get";
import { webBeautifulPlaceList } from "../../web/beautiful-place/list";
import { appBeautifulPlaceGet } from "../../app/beautiful-place/get";
import { appBeautifulPlaceList } from "../../app/beautiful-place/list";
import { appFeatureGet } from "../../app/feature/get";
import { appFeatureList } from "../../app/feature/list";
import { webFeatureGet } from "../../web/feature/get";
import { webFeatureList } from "../../web/feature/list";
import { apiMerchantCreate } from "../../api/merchant/create";
import { apiMerchantDelete } from "../../api/merchant/delete";
import { apiMerchantGet } from "../../api/merchant/get";
import { apiMerchantList } from "../../api/merchant/list";
import { apiMerchantUpdate } from "../../api/merchant/update";
import { appFoodGet } from "../../app/food/get";
import { appFoodList } from "../../app/food/list";
import { webFoodGet } from "../../web/food/get";
import { webFoodList } from "../../web/food/list";
import { roleCreateRouter } from "../../api/role/create";
import { roleDeleteRouter } from "../../api/role/delete";
import { roleUpdateRouter } from "../../api/role/update";
import { roleListRouter } from "../../api/role/list";
import { roleGetRouter } from "../../api/role/get";
import { apiInfoCategoryChangeSort } from "../../api/info-category/change-sort";
import { apiInfoCategoryCreate } from "../../api/info-category/create";
import { apiInfoCategoryDelete } from "../../api/info-category/remove";
import { apiInfoCategoryGet } from "../../api/info-category/get";
import { apiInfoCategoryList } from "../../api/info-category/list";
import { apiInfoCategorySelect } from "../../api/info-category/select";
import { apiInfoCategoryUpdate } from "../../api/info-category/update";
import { apiInfoCreate } from "../../api/info/create";
import { apiInfoDelete } from "../../api/info/delete";
import { apiInfoGet } from "../../api/info/get";
import { apiInfoList } from "../../api/info/list";
import { apiInfoUpdate } from "../../api/info/update";
import { appInfoCategoryGet } from "../../app/info-category/get";
import { appInfoCategoryList } from "../../app/info-category/list";
import { appInfoCategorySelect } from "../../app/info-category/select";
import { webInfoCategoryGet } from "../../web/info-category/get";
import { webInfoCategoryList } from "../../web/info-category/list";
import { webInfoCategorySelect } from "../../web/info-category/select";

export const DOCUMENTED_APIS = [
  adminApiList,
  apiAuthChangePassword,
  apiAuthLogin,
  apiAuthLogout,
  apiAuthMe,
  apiAuthRegister,
  apiBookingCancelRequests,
  apiBookingChangeCancelRequestStatus,
  apiBookingGet,
  apiBookingList,
  apiBookingSetCanceled,
  apiBookingSetPaid,
  apiImageList,
  apiImageUpload,
  apiPropertyCreate,
  apiPropertyDelete,
  apiPropertyGet,
  apiPropertyList,
  apiPropertySetActive,
  apiPropertyUpdate,
  apiPropertyTagCreate,
  apiPropertyTagDelete,
  apiPropertyTagGet,
  apiPropertyTagList,
  apiPropertyTagUpdate,
  apiUserDelete,
  apiUserGet,
  apiFoodCreate,
  apiFoodDelete,
  apiFoodList,
  apiFoodGet,
  apiFoodUpdate,
  apiUserList,
  apiUserUpdate,
  apiBannerCreate,
  apiBannerDelete,
  apiBannerGet,
  apiBannerList,
  apiBannerUpdate,
  apiFeatureCreate,
  apiFeatureDelete,
  apiFeatureGet,
  apiFeatureList,
  apiFeatureUpdate,
  apiBeautifulPlaceCreate,
  apiBeautifulPlaceDelete,
  apiBeautifulPlaceGet,
  apiBeautifulPlaceList,
  apiBeautifulPlaceUpdate,
  apiReferenceCreate,
  apiReferenceDelete,
  apiReferenceGet,
  apiReferenceList,
  apiReferenceUpdate,
  apiContactCreate,
  apiContactDelete,
  apiContactGet,
  apiContactList,
  apiContactUpdate,
  webContactCreate,
  apiMerchantCreate,
  apiMerchantDelete,
  apiMerchantGet,
  apiMerchantList,
  apiMerchantUpdate,
  apiInfoCategoryChangeSort,
  apiInfoCategoryCreate,
  apiInfoCategoryDelete,
  apiInfoCategoryGet,
  apiInfoCategoryList,
  apiInfoCategorySelect,
  apiInfoCategoryUpdate,
  apiInfoCreate,
  apiInfoDelete,
  apiInfoGet,
  apiInfoList,
  apiInfoUpdate,
  apiTourActivitiesCreate,
  apiTourActivitiesDelete,
  apiTourActivitiesList,
  apiTourActivitiesGet,
  apiTourActivitiesUpdate,
  apiTourDayCreate,
  apiTourDayDelete,
  apiTourDayGet,
  apiTourDayList,
  apiTourDayUpdate,
  appAuthLogin,
  appAuthLogout,
  appAuthMe,
  appBookingBook,
  appBookingCancel,
  appBookingGetPriceDetail,
  appBookingGet,
  appBookingList,
  appBookingPay,
  appAuthRegister,
  appNotificationGet,
  appNotificationList,
  appFoodGet,
  appFoodList,
  appPropertyGet,
  appPropertyList,
  appPropertyMapCluster,
  appPropertyTagGet,
  appPropertyTagList,
  appBeautifulPlaceGet,
  appBeautifulPlaceList,
  appFeatureGet,
  appFeatureList,
  appWishlistAdd,
  appWishlistList,
  appInfoCategoryGet,
  appInfoCategoryList,
  appInfoCategorySelect,
  webBeautifulPlaceGet,
  webBeautifulPlaceList,
  webFeatureGet,
  webFeatureList,
  webFoodList,
  webFoodGet,
  webInfoCategoryGet,
  webInfoCategoryList,
  webInfoCategorySelect,
  roleCreateRouter,
  roleDeleteRouter,
  roleUpdateRouter,
  roleListRouter,
  roleGetRouter,
];
