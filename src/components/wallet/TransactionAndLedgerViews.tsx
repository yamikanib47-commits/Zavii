import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Coins,
  Download,
  ExternalLink,
  FileText,
  Receipt,
  Share2,
} from 'lucide-react';
import { ZaviiLogo } from '../ZaviiLogo';
import { EmptyStateCard } from '../feedback/StatePrimitives';
import {
  CreditLedgerItem,
  TxStatus,
  WalletTx,
} from './walletTypes';

type TxFilter =
  | 'All Transactions'
  | 'Subscriptions'
  | 'Credit Purchases'
  | 'Credit Usage'
  | 'Refunds and Reversals';

const TX_FILTERS: TxFilter[] = [
  'All Transactions',
  'Subscriptions',
  'Credit Purchases',
  'Credit Usage',
  'Refunds and Reversals',
];

export const TxStatusBadge: React.FC<{ status: TxStatus }> = ({ status }) => {
  const styles: Record<TxStatus, string> = {
    Successful: 'bg-[#E8FAF3] text-[#118C5B]',
    Pending: 'bg-[#FEF3C7] text-[#B45309]',
    Failed: 'bg-[#FEE2E2] text-[#B91C1C]',
    Reversed: 'bg-[#EEF0F6] text-[#0F1633]',
    Refunded: 'bg-[#EEF0F6] text-[#0F1633]',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* Section 7: Transaction History                                             */
/* -------------------------------------------------------------------------- */
interface TransactionHistoryProps {
  transactions: WalletTx[];
  onSelectTx: (tx: WalletTx) => void;
  onBuyCredits: () => void;
  onBack: () => void;
}

export const TransactionHistoryView: React.FC<TransactionHistoryProps> = ({
  transactions,
  onSelectTx,
  onBuyCredits,
  onBack,
}) => {
  const [filter, setFilter] = useState<TxFilter>('All Transactions');

  const filtered = useMemo(() => {
    if (filter === 'All Transactions') return transactions;
    if (filter === 'Subscriptions') {
      return transactions.filter((t) => t.type === 'Subscription');
    }
    if (filter === 'Credit Purchases') {
      return transactions.filter((t) => t.type === 'Credit Purchase');
    }
    if (filter === 'Credit Usage') {
      return transactions.filter((t) => t.type === 'Credit Usage');
    }
    return transactions.filter((t) => t.type === 'Refund / Reversal');
  }, [transactions, filter]);

  return (
    <div className="max-w-3xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Wallet
      </button>

      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-md bg-[#F3F5F8] text-[#4C5570] text-[10px] font-semibold uppercase tracking-[0.06em]">
              Demo Preview
            </span>
            <span className="text-[11px] text-[#6E758A]">
              Simulated &amp; sample records
            </span>
          </div>
          <h1 className="text-[22px] font-semibold text-[#0F1633] tracking-[-0.02em]">
            Transaction History
          </h1>
          <p className="text-[12.5px] text-[#6E758A] mt-0.5">
            Preview entries for subscriptions and connection credits. Tap any item to inspect its receipt.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TX_FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F1633] text-white'
                    : 'bg-[#F3F5F8] text-[#6E758A] hover:text-[#0F1633]'
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          transactions.length === 0 ? (
            <EmptyStateCard
              icon={<Receipt className="w-4 h-4" />}
              title="No transactions yet"
              description="Membership payments and connection credit purchases appear here."
              primaryLabel="Buy Credits"
              onPrimary={onBuyCredits}
            />
          ) : (
            <EmptyStateCard
              icon={<Receipt className="w-4 h-4" />}
              title="No matching transactions"
              description={`No ${filter.toLowerCase()} records found in your wallet history.`}
              primaryLabel="Show all transactions"
              onPrimary={() => setFilter('All Transactions')}
            />
          )
        ) : (
          <div className="space-y-2">
            {filtered.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTx(tx)}
                className="w-full text-left rounded-[16px] bg-[#F8F9FC] hover:bg-[#EEF0F6] px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0F1633] truncate">
                      {tx.description}
                    </span>
                    <TxStatusBadge status={tx.status} />
                  </div>
                  <div className="text-[11.5px] text-[#6E758A] mt-0.5 truncate tabular-nums">
                    {tx.type} · {tx.paymentMethod} · {tx.dateTime} · #{tx.refNumber}
                  </div>
                </div>

                <div className="text-right shrink-0 flex items-center gap-2">
                  <div>
                    <div className="text-[14px] font-semibold text-[#0F1633] tabular-nums">
                      {tx.amountDisplay}
                    </div>
                    {tx.receiptNumber && (
                      <div className="text-[10.5px] text-[#6E758A] tabular-nums">
                        {tx.receiptNumber}
                      </div>
                    )}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#8E95A8]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Section 8: Transaction Details and Receipts                                */
/* -------------------------------------------------------------------------- */
interface TransactionDetailProps {
  tx: WalletTx;
  agentName: string;
  agentPhone: string;
  onOpenConnection?: (connectionId: string) => void;
  onBack: () => void;
}

export const TransactionDetailView: React.FC<TransactionDetailProps> = ({
  tx,
  agentName,
  agentPhone,
  onOpenConnection,
  onBack,
}) => {
  const [copied, setCopied] = useState(false);

  const receiptText = [
    'ZAVII PLATFORM RECEIPT',
    `Receipt No: ${tx.receiptNumber || `RCT-${tx.refNumber}`}`,
    `Transaction Ref: ${tx.refNumber}`,
    `Date: ${tx.dateTime}`,
    `Status: ${tx.status}`,
    `Agent: ${agentName} (${agentPhone})`,
    `Description: ${tx.description}`,
    `Item: ${tx.itemDetail}`,
    `Amount: ${tx.amountDisplay}`,
    `Method: ${tx.paymentMethod}`,
    'Note: Payment for ZAVII platform services, not a vehicle purchase.',
  ].join('\n');

  const handleDownload = () => {
    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tx.receiptNumber || tx.refNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(receiptText);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Wallet
      </button>

      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F0F2F7]">
          <ZaviiLogo size="sm" />
          <TxStatusBadge status={tx.status} />
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E758A]">
            {tx.type}
          </div>
          <h1 className="text-[20px] font-semibold text-[#0F1633] mt-0.5">
            {tx.description}
          </h1>
          <div className="text-[28px] font-bold text-[#0F1633] tabular-nums mt-1">
            {tx.amountDisplay}
          </div>
        </div>

        <dl className="rounded-[16px] bg-[#F8F9FC] border border-[#E7EAF2] p-4 space-y-2.5 text-[12.5px]">
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Receipt number</dt>
            <dd className="font-semibold text-[#0F1633] tabular-nums">
              {tx.receiptNumber || `RCT-${tx.refNumber}`}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Transaction reference</dt>
            <dd className="font-medium text-[#0F1633] tabular-nums">{tx.refNumber}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Date &amp; time</dt>
            <dd className="font-medium text-[#0F1633]">{tx.dateTime}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Agent account</dt>
            <dd className="font-medium text-[#0F1633] text-right">
              {agentName} · {agentPhone}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Item / Service</dt>
            <dd className="font-medium text-[#0F1633] text-right">{tx.itemDetail}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#6E758A]">Payment method</dt>
            <dd className="font-medium text-[#0F1633]">{tx.paymentMethod}</dd>
          </div>
        </dl>

        {tx.connectionId && onOpenConnection && (
          <button
            type="button"
            onClick={() => onOpenConnection(tx.connectionId!)}
            className="w-full py-2.5 px-4 rounded-[14px] bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] text-[12.5px] font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Connection {tx.connectionRef}
          </button>
        )}

        <div className="rounded-[12px] bg-[#F8F9FC] px-3.5 py-2.5 text-[11.5px] text-[#6E758A] flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 shrink-0 text-[#0F1633]" />
          <span>
            Preview receipt for ZAVII platform services only — live receipts and payment processing launch later.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2.5 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Receipt
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="px-4 py-2.5 rounded-full bg-[#EEF0F6] hover:bg-[#E1E5F0] text-[#0F1633] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#118C5B]" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? 'Copied receipt' : 'Share Receipt'}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="ml-auto text-[12.5px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
          >
            Return to Wallet
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Section 9: Connection Credit Ledger                                        */
/* -------------------------------------------------------------------------- */
interface CreditLedgerProps {
  credits: number;
  ledger: CreditLedgerItem[];
  onOpenConnection: (connectionId: string) => void;
  onBuyCredits: () => void;
  onBack: () => void;
}

export const CreditLedgerView: React.FC<CreditLedgerProps> = ({
  credits,
  ledger,
  onOpenConnection,
  onBuyCredits,
  onBack,
}) => {
  const purchased = ledger
    .filter((l) => l.category === 'purchased')
    .reduce((sum, l) => sum + l.change, 0);
  const promo = ledger
    .filter((l) => l.category === 'promotional')
    .reduce((sum, l) => sum + l.change, 0);
  const consumed = Math.abs(
    ledger
      .filter((l) => l.category === 'consumed')
      .reduce((sum, l) => sum + l.change, 0)
  );
  const reversed = ledger
    .filter((l) => l.category === 'reversed')
    .reduce((sum, l) => sum + l.change, 0);

  return (
    <div className="max-w-3xl space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Wallet
      </button>

      <div className="bg-white rounded-[22px] border border-[#E7EAF2] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold text-[#0F1633] tracking-[-0.02em]">
              Connection Credit Ledger
            </h1>
            <p className="text-[12.5px] text-[#6E758A] mt-0.5">
              Connection credits are non-withdrawable platform credits—separate from Kwacha cash.
            </p>
          </div>
          <button
            type="button"
            onClick={onBuyCredits}
            className="px-4 py-2 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Coins className="w-3.5 h-3.5" />
            Buy Credits
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
          {[
            ['Opening', '0'],
            ['Purchased', `+${purchased}`],
            ['Promotional', `+${promo}`],
            ['Consumed', `-${consumed}`],
            ['Reversed', `+${reversed}`],
            ['Available', `${credits}`],
          ].map(([label, val], idx) => (
            <div
              key={label}
              className={`rounded-2xl p-3 border ${
                idx === 5
                  ? 'bg-[#121933] text-white border-[#121933]'
                  : 'bg-[#F8F9FC] text-[#0F1633] border-[#E7EAF2]'
              }`}
            >
              <div
                className={`text-[10.5px] font-medium ${
                  idx === 5 ? 'text-[#66F7C2]' : 'text-[#6E758A]'
                }`}
              >
                {label}
              </div>
              <div className="text-[18px] font-semibold tabular-nums mt-0.5">{val}</div>
            </div>
          ))}
        </div>

        {promo > 0 && (
          <div className="rounded-[12px] bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2 text-[11.5px] text-[#92400E]">
            Promotional credits (+{promo}) expire in 14 days if unused.
          </div>
        )}

        {ledger.length === 0 ? (
          <EmptyStateCard
            icon={<Coins className="w-4 h-4" />}
            title="No credit activity yet"
            description="Purchased, promotional, and used connection credits appear here."
            primaryLabel="Buy Credits"
            onPrimary={onBuyCredits}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E7EAF2] text-[11px] uppercase tracking-[0.05em] text-[#6E758A]">
                  <th className="py-2.5 pr-3 font-semibold">Activity</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Change</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F7]">
                {ledger.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8F9FC]">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-[#0F1633]">{item.activity}</div>
                      <div className="text-[11.5px] text-[#6E758A] flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span>{item.timestamp}</span>
                        {item.note && <span>· {item.note}</span>}
                        {item.connectionId && item.connectionRef && (
                          <button
                            type="button"
                            onClick={() => onOpenConnection(item.connectionId!)}
                            className="text-[#118C5B] font-semibold hover:underline cursor-pointer inline-flex items-center gap-0.5"
                          >
                            · {item.connectionRef}
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-semibold tabular-nums ${
                        item.change > 0 ? 'text-[#118C5B]' : 'text-[#0F1633]'
                      }`}
                    >
                      {item.change > 0 ? `+${item.change}` : item.change}
                    </td>
                    <td className="py-3 pl-3 text-right font-semibold text-[#0F1633] tabular-nums">
                      {item.balanceAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
