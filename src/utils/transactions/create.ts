import { CODE_TYPES } from "../../constant/CODE_TYPES";
import { TRANSACTION_STATUS } from "../../constant/TRANSACTION_STATUS";
import { Transaction } from "../../model/Transaction";
import { getCode } from "../get-code";

export const createTransaction = async (data: {
  type: string,
  paymentMethod: string,
  objectType: string,
  object: string,
  user?: string,
  merchant: string,
  amount: number,
  description: string,
  debitBankCode ?: string,
  debitBankBranch ?: string | null,
  debitBankAccountName ?: string,
  debitBankAccountNumber ?: string,
  debitBankAccountCurrency?: string,
  creditBankCode ?: string,
  creditBankBranch ?: string | null,
  creditBankAccountName ?: string,
  creditBankAccountNumber ?: string,
  creditBankAccountCurrency?: string,
  date?: string,
  search?: string | "",
}) => {
  const code = "T" + await getCode(CODE_TYPES.TRANSACTION);

  const transaction = await new Transaction({
    code                     : code,
    type                     : data.type,
    paymentMethod            : data.paymentMethod,
    objectType               : data.objectType,
    object                   : data.object,
    user                     : data.user,
    merchant                 : data.merchant,
    amount                   : data.amount,
    currency                 : "MNT",
    description              : data.description,
    debitBankCode            : data.debitBankCode,
    debitBankBranch          : data.debitBankBranch,
    debitBankAccountName     : data.debitBankAccountName,
    debitBankAccountNumber   : data.debitBankAccountNumber,
    debitBankAccountCurrency : data.debitBankAccountCurrency,
    creditBankCode           : data.creditBankCode,
    creditBankBrach          : data.creditBankBranch,
    creditBankAccountName    : data.creditBankAccountName,
    creditBankAccountNumber  : data.creditBankAccountNumber,
    creditBankAccountCurrency: data.creditBankAccountCurrency,
    status                   : TRANSACTION_STATUS.CONFIRMED.code,
    statusDate               : data.date ? data.date : new Date(),
    createdAt                : data.date ? data.date : new Date(),
    search                   : data.search
  }).save();

  return transaction;
};