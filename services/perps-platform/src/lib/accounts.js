import { state } from "../state.js";

export function ensureAccount(accountId) {
  if (!accountId || typeof accountId !== "string") {
    throw new Error("INVALID_ACCOUNT_ID");
  }
  if (!state.accounts.has(accountId)) {
    const now = new Date().toISOString();
    state.accounts.set(accountId, {
      id: accountId,
      collateral: 0,
      realizedPnl: 0,
      feesPaid: 0,
      positions: {},
      createdAt: now,
      updatedAt: now
    });
  }
  return state.accounts.get(accountId);
}

function cloneAccount(account) {
  return {
    ...account,
    positions: Object.fromEntries(
      Object.entries(account.positions || {}).map(([marketId, pos]) => [
        marketId,
        { ...pos }
      ])
    )
  };
}

export function deposit(accountId, amount) {
  const numeric = toPositiveNumber(amount);
  const account = cloneAccount(ensureAccount(accountId));
  account.collateral += numeric;
  account.updatedAt = new Date().toISOString();
  state.accounts.set(accountId, account);
  return toAccountView(account);
}

export function withdraw(accountId, amount) {
  const numeric = toPositiveNumber(amount);
  const existing = ensureAccount(accountId);
  const account = cloneAccount(existing);
  const marginUsed = computeMarginUsage(account);
  const available = account.collateral - marginUsed;
  if (numeric > available) {
    throw new Error("INSUFFICIENT_AVAILABLE_COLLATERAL");
  }
  account.collateral -= numeric;
  account.updatedAt = new Date().toISOString();
  state.accounts.set(accountId, account);
  return toAccountView(account);
}

export function getAccountView(accountId) {
  const account = state.accounts.get(accountId);
  if (!account) {
    throw new Error("ACCOUNT_NOT_FOUND");
  }
  return toAccountView(account);
}

export function listAccounts() {
  return Array.from(state.accounts.values()).map(toAccountView);
}

export function computeMarginUsage(account) {
  return Object.values(account.positions || {}).reduce(
    (acc, pos) => acc + (pos.marginRequirement || 0),
    0
  );
}

export function commitAccount(account) {
  state.accounts.set(account.id, account);
}

export function toAccountView(account) {
  const marginUsed = computeMarginUsage(account);
  const availableCollateral = account.collateral - marginUsed;
  return {
    id: account.id,
    collateral: account.collateral,
    realizedPnl: account.realizedPnl,
    feesPaid: account.feesPaid,
    marginUsed,
    availableCollateral,
    positions: Object.values(account.positions || {}).map((pos) => ({
      marketId: pos.marketId,
      size: pos.size,
      entryPrice: pos.entryPrice,
      marginRequirement: pos.marginRequirement,
      leverage: pos.leverage,
      createdAt: pos.createdAt,
      updatedAt: pos.updatedAt
    })),
    createdAt: account.createdAt,
    updatedAt: account.updatedAt
  };
}

function toPositiveNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("INVALID_AMOUNT");
  }
  return num;
}

export function copyAccount(accountId) {
  const account = ensureAccount(accountId);
  return cloneAccount(account);
}

