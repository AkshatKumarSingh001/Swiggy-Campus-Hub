import React, { useState } from 'react';
import {
  MapPin,
  Search,
  Sparkles,
  Store,
  Truck,
  Moon,
  Clock,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Users,
  CheckCircle2,
  X,
  Lock,
  Gift,
  Award,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  QrCode,
  KeyRound,
  Loader2,
} from 'lucide-react';
import QrCodeSvg from './QrCodeSvg';
import {
  CAMPUS_INFO,
  CANTEEN_OUTLETS,
  SHUTTLE_SLOTS,
  SHUTTLE_RESTAURANTS,
  GROUP_BASKET_PRESET,
  HOSTEL_BLOCKS,
  REWARD_OFFERS,
  formatCountdown,
} from '../data/campusData';

function VegDot({ veg = true }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0 ${
        veg ? 'border-[#1BA672]' : 'border-[#DC2626]'
      }`}
      title={veg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${veg ? 'bg-[#1BA672]' : 'bg-[#DC2626]'}`}
      />
    </span>
  );
}

export default function MobilePrototype({
  activeTab,
  onTabChange,
  searchQuery,
  setSearchQuery,
  aiBanner,
  aiLoading,
  onAiSearch,
  onClearAiBanner,
  expandedOutletId,
  onToggleOutlet,
  canteenCart,
  onUpdateCanteenCart,
  onPlaceCanteenOrder,
  activeSlotId,
  onSelectSlot,
  batchCount,
  cutoffSeconds,
  onRefreshBatchPool,
  groupBasketLoaded,
  onToggleGroupBasket,
  shuttleCart,
  onUpdateShuttleCart,
  shuttleFeeWaived,
  onLockShuttleOrder,
  activeBlockId,
  onSelectBlock,
  podInventory,
  onUnlockPodSnack,
  rewardPoints,
  redeemedRewards,
  onRedeemReward,
  modalState,
  onCloseModal,
  toastMessage,
}) {
  const [shuttleDrawerOpen, setShuttleDrawerOpen] = useState(true);

  // Canteen cart calculations
  const allCanteenItems = CANTEEN_OUTLETS.flatMap((o) => o.items);
  const canteenCartEntries = Object.entries(canteenCart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = allCanteenItems.find((i) => i.id === id);
      return item ? { ...item, qty } : null;
    })
    .filter(Boolean);
  const canteenItemCount = canteenCartEntries.reduce((sum, i) => sum + i.qty, 0);
  const canteenSubtotal = canteenCartEntries.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Shuttle cart calculations
  const allShuttleItems = SHUTTLE_RESTAURANTS.flatMap((r) => r.items);
  const customShuttleEntries = Object.entries(shuttleCart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = allShuttleItems.find((i) => i.id === id);
      return item ? { ...item, qty } : null;
    })
    .filter(Boolean);

  const effectiveShuttleSubtotal = groupBasketLoaded
    ? GROUP_BASKET_PRESET.subtotal
    : customShuttleEntries.reduce((sum, i) => sum + i.price * i.qty, 0);
  const effectiveShuttleFee =
    effectiveShuttleSubtotal > 0 ? (shuttleFeeWaived ? 0 : CAMPUS_INFO.shuttleFlatFee) : 0;
  const effectiveShuttleTotal = effectiveShuttleSubtotal + effectiveShuttleFee;
  const splitMemberCount = groupBasketLoaded ? GROUP_BASKET_PRESET.members.length : 1;
  const perStudentAmount = splitMemberCount > 1 ? effectiveShuttleTotal / splitMemberCount : effectiveShuttleTotal;
  const hasShuttleCheckout = groupBasketLoaded || customShuttleEntries.length > 0;

  const activeSlot = SHUTTLE_SLOTS.find((s) => s.id === activeSlotId) || SHUTTLE_SLOTS[0];
  const slotLockedOrders = Math.min(
    CAMPUS_INFO.batchCapacity,
    Math.max(1, batchCount + activeSlot.lockedOrdersOffset)
  );
  const slotPercent = Math.round((slotLockedOrders / CAMPUS_INFO.batchCapacity) * 100);
  const isVanConfirmed = activeSlot.id === 'sat-6' || slotLockedOrders >= CAMPUS_INFO.batchMinThreshold;

  const activeBlock = HOSTEL_BLOCKS.find((b) => b.id === activeBlockId) || HOSTEL_BLOCKS[0];
  const blockSnacks = podInventory[activeBlockId] || [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      onAiSearch('Meal under ₹250, Sat 6 PM');
      return;
    }
    onAiSearch(trimmed);
  };

  return (
    <div className="h-full flex items-center justify-center p-3 lg:p-4 min-h-0">
      {/* Mobile Device Frame */}
      <div className="relative w-full max-w-[408px] h-full max-h-[820px] bg-white rounded-[24px] border border-[#E5DDD3] shadow-[0_8px_28px_rgba(40,44,63,0.08)] flex flex-col overflow-hidden">
        {/* Top subtle device speaker bar */}
        <div className="h-5 bg-white flex items-center justify-between px-5 pt-1.5 shrink-0">
          <span className="text-[10px] font-semibold text-[#282C3F] font-mono">21:31</span>
          <div className="w-16 h-1.5 rounded-full bg-[#E5DDD3]" />
          <span className="text-[10px] font-medium text-[#686B78]">5G · 94%</span>
        </div>

        {/* Sticky Mobile Header */}
        <header className="px-3.5 pt-2 pb-2.5 bg-white border-b border-[#E5DDD3] shrink-0 space-y-2">
          {/* Geofenced Location Line */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-6 h-6 rounded-md bg-[#FFF5EE] flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#FC8019]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[12.5px] font-bold text-[#282C3F] truncate">
                    VIT Bhopal University
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F4F1EC] text-[#686B78] border border-[#E5DDD3] shrink-0">
                    466114
                  </span>
                </div>
                <p className="text-[10px] text-[#686B78] truncate">
                  Campus Mode · Kothri Kalan Geofence Active
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#ECF5F1] text-[#1BA672] text-[10px] font-semibold shrink-0">
              <ShieldCheck className="w-3 h-3" />
              Verified
            </span>
          </div>

          {/* Global AI Cravings Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 text-[#FC8019] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Ask Swiggy AI (e.g., "Meal under ₹250, Sat 6 PM")'
              className="w-full h-8.5 pl-8 pr-14 rounded-lg bg-[#FBF9F5] border border-[#E5DDD3] text-[11.5px] text-[#282C3F] placeholder:text-[#686B78] focus:outline-none focus:border-[#FC8019] focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-md bg-[#FC8019] hover:bg-[#E85D1A] disabled:opacity-65 text-white text-[10px] font-semibold cursor-pointer transition-colors"
            >
              {aiLoading ? 'Checking' : 'Ask AI'}
            </button>
          </form>

          {/* 1-Click Quick Prompt Chip OR Subtle Consumer Loading Cue */}
          <div className="flex items-center gap-1.5 overflow-x-auto min-h-[26px]">
            {aiLoading ? (
              <div className="w-full flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#FFF5EE] border border-[#FC8019]/25 text-[#E85D1A] text-[10.5px] font-medium trace-enter">
                <Loader2 className="w-3 h-3 animate-spin text-[#FC8019] shrink-0" />
                <span className="truncate">Checking live menus &amp; batch pool...</span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onAiSearch('Meal under ₹250, Sat 6 PM')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF5EE] border border-[#FC8019]/35 hover:border-[#FC8019] text-[#E85D1A] text-[10.5px] font-medium cursor-pointer transition-colors shrink-0"
                >
                  <Sparkles className="w-3 h-3 text-[#FC8019]" />
                  &ldquo;Meal under ₹250, Sat 6 PM&rdquo;
                </button>
                <span className="text-[10px] text-[#686B78] shrink-0">Quick pick</span>
              </>
            )}
          </div>

          {/* 3-Tab Switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F4F1EC] border border-[#E5DDD3]">
            {[
              { id: 'canteen', label: 'Canteen', icon: Store },
              { id: 'shuttle', label: 'Shuttle', icon: Truck },
              { id: 'nightpod', label: 'Night Pod', icon: Moon },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#FC8019] shadow-[0_1px_3px_rgba(40,44,63,0.08)] border border-[#E5DDD3]'
                      : 'text-[#686B78] hover:text-[#282C3F] border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Scrollable Tab Content Area */}
        <div className="flex-1 overflow-y-auto mobile-scroll bg-[#FBF9F5] p-3 space-y-2.5 min-h-0">
          {/* ===================================================== */}
          {/* TAB 1: CANTEEN (Acquire · ₹0 Student Fee)              */}
          {/* ===================================================== */}
          {activeTab === 'canteen' && (
            <>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[#ECF5F1] border border-[#1BA672]/25">
                <div>
                  <p className="text-[11px] font-bold text-[#1BA672]">
                    Campus Skip-the-Queue
                  </p>
                  <p className="text-[10px] text-[#282C3F]">
                    ₹0 Student Convenience Fee · Zero-fee campus pickup
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#1BA672]/30 text-[#1BA672] text-[10px] font-bold">
                  ₹0 FEE
                </span>
              </div>

              <div className="space-y-2">
                {CANTEEN_OUTLETS.map((outlet) => {
                  const isExpanded = expandedOutletId === outlet.id;
                  const isLow = outlet.statusTone === 'amber';
                  return (
                    <div
                      key={outlet.id}
                      className="rounded-xl bg-white border border-[#E5DDD3] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleOutlet(outlet.id)}
                        className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#FBF9F5] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[12.5px] font-bold text-[#282C3F] truncate">
                              {outlet.name}
                            </h3>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold shrink-0 ${
                                isLow
                                  ? 'bg-[#FEF3C7] text-[#D97706]'
                                  : 'bg-[#ECF5F1] text-[#1BA672]'
                              }`}
                            >
                              {outlet.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#686B78]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {outlet.waitMinutes} min wait
                            </span>
                            <span>·</span>
                            <span className="truncate">{outlet.location}</span>
                          </div>
                        </div>
                        <span className="text-[#686B78] shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#E5DDD3] divide-y divide-[#F4F1EC] px-3">
                          {outlet.items.map((item) => {
                            const qty = canteenCart[item.id] || 0;
                            return (
                              <div
                                key={item.id}
                                className="py-2 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <VegDot veg={item.veg} />
                                    <span className="text-[12px] font-semibold text-[#282C3F] truncate">
                                      {item.name}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-0.5 pl-5">
                                    <span className="text-[11.5px] font-bold text-[#282C3F]">
                                      ₹{item.price}
                                    </span>
                                    <span className="text-[10px] text-[#686B78]">{item.tag}</span>
                                  </div>
                                </div>

                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateCanteenCart(item, 1)}
                                    className="px-3 py-1 rounded-lg bg-white border border-[#1BA672] text-[#1BA672] hover:bg-[#ECF5F1] text-[11px] font-bold cursor-pointer transition-colors shrink-0"
                                  >
                                    ADD
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center rounded-lg bg-[#1BA672] text-white shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => onUpdateCanteenCart(item, -1)}
                                      className="p-1.5 hover:bg-[#158f61] rounded-l-lg cursor-pointer"
                                      aria-label={`Remove ${item.name}`}
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="px-1.5 text-[11px] font-bold">{qty}</span>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateCanteenCart(item, 1)}
                                      className="p-1.5 hover:bg-[#158f61] rounded-r-lg cursor-pointer"
                                      aria-label={`Add ${item.name}`}
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-white border border-[#E5DDD3] px-3 py-2.5 text-[10.5px] text-[#686B78] flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#FC8019] shrink-0" />
                <span>
                  Skip hostel-rush queues at UB, Mayuri, and Bistro. Earn <strong className="text-[#282C3F]">+15 pts</strong> per pre-order.
                </span>
              </div>
            </>
          )}

          {/* ===================================================== */}
          {/* TAB 2: SHUTTLE (Monetize · Flat ₹39 Batch-Drop)        */}
          {/* ===================================================== */}
          {activeTab === 'shuttle' && (
            <>
              {/* AI Recommendation Banner */}
              {aiBanner && (
                <div className="rounded-xl bg-[#FFF5EE] border border-[#FC8019]/40 px-3 py-2 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-[#FC8019] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#E85D1A]">
                        Swiggy AI Match
                      </p>
                      <p className="text-[11px] text-[#282C3F] leading-snug">
                        {aiBanner}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClearAiBanner}
                    className="text-[#686B78] hover:text-[#282C3F] p-0.5 cursor-pointer shrink-0"
                    aria-label="Dismiss AI banner"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Slot Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {SHUTTLE_SLOTS.map((slot) => {
                  const isActive = slot.id === activeSlotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onSelectSlot(slot.id)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[10.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                        isActive
                          ? 'bg-[#282C3F] border-[#282C3F] text-white'
                          : 'bg-white border-[#E5DDD3] text-[#686B78] hover:text-[#282C3F]'
                      }`}
                    >
                      {slot.id === 'sat-6' ? slot.displayLabel : slot.label}
                    </button>
                  );
                })}
              </div>

              {/* Hero Live Batch Tracker Card */}
              <div className="rounded-xl bg-white border border-[#E5DDD3] p-3 space-y-2 shadow-[0_2px_8px_rgba(40,44,63,0.04)]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isVanConfirmed ? 'bg-[#1BA672]' : 'bg-[#D97706]'
                        }`}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                        Live Batch Pool · Flat ₹39 Fee
                      </span>
                    </div>
                    <p className="text-[13px] font-bold text-[#282C3F] mt-0.5">
                      {slotLockedOrders} / {CAMPUS_INFO.batchCapacity} orders locked{' '}
                      <span className={isVanConfirmed ? 'text-[#1BA672]' : 'text-[#D97706]'}>
                        — {isVanConfirmed ? 'van confirmed' : 'filling fast'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onRefreshBatchPool}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F1EC] hover:bg-[#EAE5DC] border border-[#E5DDD3] text-[10px] font-semibold text-[#282C3F] cursor-pointer transition-colors shrink-0"
                    title="Refresh batch pool via MCP"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Refresh Pool
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-[#F4F1EC] overflow-hidden border border-[#E5DDD3]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isVanConfirmed ? 'bg-[#1BA672]' : 'bg-[#FC8019]'
                      }`}
                      style={{ width: `${slotPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-[#1BA672] font-semibold">{slotPercent}% filled</span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#E85D1A]">
                      <Clock className="w-3 h-3" />
                      Cutoff {formatCountdown(cutoffSeconds)}
                    </span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-[#F4F1EC] flex items-center justify-between gap-2 text-[10px] text-[#686B78]">
                  <span>Insulated hot-box van · Pickup: Approved Campus Drop Bay</span>
                </div>
              </div>

              {/* 1-Click Hostel Group Basket Toggle */}
              <button
                type="button"
                onClick={onToggleGroupBasket}
                className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                  groupBasketLoaded
                    ? 'bg-[#FFF5EE] border-[#FC8019] text-[#E85D1A]'
                    : 'bg-white border-[#E5DDD3] hover:border-[#FC8019] text-[#282C3F]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Users className="w-4 h-4 text-[#FC8019] shrink-0" />
                  <span className="text-[11.5px] font-bold truncate">
                    {groupBasketLoaded
                      ? 'Hostel Group Basket Loaded (3 Roommates · ₹610)'
                      : 'Load Hostel Group Basket (3 Roommates · ₹610)'}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    groupBasketLoaded
                      ? 'bg-[#FC8019] text-white'
                      : 'bg-[#F4F1EC] text-[#282C3F]'
                  }`}
                >
                  {groupBasketLoaded ? 'ACTIVE' : 'LOAD'}
                </span>
              </button>

              {/* Curated Travel-Resilient City Menus */}
              <div className="space-y-2.5 pb-2">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                    Travel-Resilient City Menus
                  </span>
                  <span className="text-[10px] text-[#686B78]">Sehore &amp; Bhopal Hubs</span>
                </div>

                {SHUTTLE_RESTAURANTS.map((rest) => (
                  <div
                    key={rest.id}
                    className="rounded-xl bg-white border border-[#E5DDD3] overflow-hidden"
                  >
                    <div className="px-3 py-2 bg-[#FBF9F5] border-b border-[#E5DDD3] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[12.5px] font-bold text-[#282C3F] truncate">
                          {rest.name}
                        </h3>
                        <p className="text-[10px] text-[#686B78]">
                          {rest.hubLabel} · {rest.packaging}
                        </p>
                      </div>
                      <span className="px-1.5 py-0.5 rounded bg-white border border-[#E5DDD3] text-[10px] font-semibold text-[#1BA672] shrink-0">
                        {rest.rating}
                      </span>
                    </div>

                    <div className="divide-y divide-[#F4F1EC] px-3">
                      {rest.items.map((item) => {
                        const qty = shuttleCart[item.id] || 0;
                        const isHighlighted = Boolean(aiBanner && item.aiPick);
                        return (
                          <div
                            key={item.id}
                            className={`py-2.5 flex items-center justify-between gap-2 rounded-lg transition-colors ${
                              isHighlighted ? 'bg-[#FFF5EE]/80 -mx-1.5 px-1.5 my-1 border border-[#FC8019]/30' : ''
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <VegDot veg={item.veg} />
                                <span className="text-[12px] font-semibold text-[#282C3F] truncate">
                                  {item.name}
                                </span>
                                {isHighlighted && (
                                  <span className="px-1.5 py-0.2 rounded bg-[#FC8019] text-white text-[9px] font-bold shrink-0">
                                    AI PICK
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5 pl-5">
                                <span className="text-[11.5px] font-bold text-[#282C3F]">
                                  ₹{item.price}
                                </span>
                                <span className="text-[10px] text-[#686B78] truncate">
                                  {item.note}
                                </span>
                              </div>
                            </div>

                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => onUpdateShuttleCart(item, 1)}
                                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors shrink-0 ${
                                  isHighlighted
                                    ? 'bg-[#FC8019] text-white hover:bg-[#E85D1A]'
                                    : 'bg-white border border-[#FC8019] text-[#E85D1A] hover:bg-[#FFF5EE]'
                                }`}
                              >
                                {isHighlighted ? 'Add to Basket' : 'ADD'}
                              </button>
                            ) : (
                              <div className="inline-flex items-center rounded-lg bg-[#FC8019] text-white shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onUpdateShuttleCart(item, -1)}
                                  className="p-1 hover:bg-[#E85D1A] rounded-l-lg cursor-pointer"
                                  aria-label={`Remove ${item.name}`}
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-1.5 text-[11px] font-bold">{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateShuttleCart(item, 1)}
                                  className="p-1 hover:bg-[#E85D1A] rounded-r-lg cursor-pointer"
                                  aria-label={`Add ${item.name}`}
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ===================================================== */}
          {/* TAB 3: NIGHT POD (Retain · 10 PM – 2 AM)               */}
          {/* ===================================================== */}
          {activeTab === 'nightpod' && (
            <>
              <div className="rounded-xl bg-[#FFF5EE] border border-[#FC8019]/30 px-3 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11.5px] font-bold text-[#282C3F] flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-[#FC8019]" />
                    Instamart Night Pod
                  </p>
                  <p className="text-[10px] text-[#686B78] mt-0.5">
                    Active 10 PM – 2 AM · Zero Rider Cost · MRP Snacks
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#ECF5F1] border border-[#1BA672]/30 text-[#1BA672] text-[9.5px] font-bold shrink-0">
                  LIVE
                </span>
              </div>

              {/* Hostel Block Switcher */}
              <div className="grid grid-cols-2 gap-1.5">
                {HOSTEL_BLOCKS.map((block) => {
                  const isActive = block.id === activeBlockId;
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => onSelectBlock(block.id)}
                      className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#FFF5EE] border-[#FC8019] text-[#282C3F]'
                          : 'bg-white border-[#E5DDD3] text-[#686B78] hover:text-[#282C3F]'
                      }`}
                    >
                      <p className="text-[11px] font-bold truncate">{block.shortName}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          block.id === 'girls-1' ? 'text-[#E85D1A] font-medium' : 'text-[#686B78]'
                        }`}
                      >
                        {block.demandStat}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Inventory Card */}
              <div className="rounded-xl bg-white border border-[#E5DDD3] overflow-hidden">
                <div className="px-3 py-2 bg-[#FBF9F5] border-b border-[#E5DDD3] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#282C3F]">
                    {activeBlock.podId} · {activeBlock.lobbyNote}
                  </span>
                  <span className="text-[10px] font-mono text-[#686B78]">MRP</span>
                </div>

                <div className="divide-y divide-[#F4F1EC] px-3">
                  {blockSnacks.map((sku) => {
                    const isLow = sku.stock <= 4;
                    const outOfStock = sku.stock <= 0;
                    return (
                      <div
                        key={sku.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-[#F4F1EC] border border-[#E5DDD3] text-[#686B78] shrink-0">
                              {sku.bay}
                            </span>
                            <span className="text-[12px] font-semibold text-[#282C3F] truncate">
                              {sku.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 pl-6">
                            <span className="text-[11.5px] font-bold text-[#282C3F]">
                              ₹{sku.mrp} MRP
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                                outOfStock
                                  ? 'bg-[#F4F1EC] text-[#686B78]'
                                  : isLow
                                  ? 'bg-[#FEF3C7] text-[#D97706]'
                                  : 'bg-[#ECF5F1] text-[#1BA672]'
                              }`}
                            >
                              {outOfStock
                                ? 'Sold Out'
                                : isLow
                                ? `${sku.stock} left (Low Stock)`
                                : `${sku.stock} left`}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onUnlockPodSnack(sku)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold shrink-0 transition-colors ${
                            outOfStock
                              ? 'bg-[#F4F1EC] text-[#686B78] cursor-not-allowed'
                              : 'bg-[#FC8019] hover:bg-[#E85D1A] text-white cursor-pointer'
                          }`}
                        >
                          <Lock className="w-3 h-3" />
                          Unlock with 1-Tap Pay
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Student Rewards Redemption Strip */}
              <div className="rounded-xl bg-white border border-[#E5DDD3] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FC8019]" />
                    <span className="text-[11.5px] font-bold text-[#282C3F]">
                      Swiggy Student Rewards
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF5EE] border border-[#FC8019]/30 text-[#E85D1A] text-[11px] font-bold font-mono">
                    {rewardPoints} pts
                  </span>
                </div>

                <div className="space-y-1.5">
                  {REWARD_OFFERS.map((offer) => {
                    const alreadyRedeemed = redeemedRewards.includes(offer.id);
                    const canAfford = rewardPoints >= offer.pointsCost;
                    return (
                      <button
                        key={offer.id}
                        type="button"
                        disabled={alreadyRedeemed || !canAfford}
                        onClick={() => onRedeemReward(offer)}
                        className={`w-full px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors ${
                          alreadyRedeemed
                            ? 'bg-[#ECF5F1] border-[#1BA672]/30 text-[#1BA672] cursor-default'
                            : canAfford
                            ? 'bg-[#FBF9F5] border-[#E5DDD3] hover:border-[#FC8019] hover:bg-[#FFF5EE] text-[#282C3F] cursor-pointer'
                            : 'bg-[#F4F1EC] border-[#E5DDD3] text-[#686B78] cursor-not-allowed opacity-75'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Gift className={`w-3.5 h-3.5 shrink-0 ${alreadyRedeemed ? 'text-[#1BA672]' : 'text-[#FC8019]'}`} />
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold truncate">
                              Redeem {offer.pointsCost} pts → {offer.title}
                            </p>
                            <p className="text-[9.5px] text-[#686B78] truncate">
                              {offer.subtitle} · {offer.serverShort}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold shrink-0">
                          {alreadyRedeemed ? 'APPLIED' : 'REDEEM'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Bottom Cart / Checkout Drawer for Canteen */}
        {activeTab === 'canteen' && canteenItemCount > 0 && (
          <div className="p-2.5 bg-white border-t border-[#E5DDD3] shadow-[0_-4px_12px_rgba(40,44,63,0.06)] shrink-0">
            <div className="rounded-xl bg-[#1BA672] text-white p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-[11.5px] font-bold">
                    {canteenItemCount} {canteenItemCount === 1 ? 'item' : 'items'} · ₹{canteenSubtotal}
                  </span>
                </div>
                <p className="text-[10px] text-white/90">Canteen Skip-Queue Fee: ₹0</p>
              </div>
              <button
                type="button"
                onClick={onPlaceCanteenOrder}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white text-[#1BA672] hover:bg-[#ECF5F1] text-[10.5px] font-bold cursor-pointer transition-colors shrink-0"
              >
                Place ₹0-Fee Pre-Order
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Sticky Bottom Checkout Drawer for Shuttle */}
        {activeTab === 'shuttle' && hasShuttleCheckout && (
          <div className="bg-white border-t border-[#E5DDD3] shadow-[0_-4px_14px_rgba(40,44,63,0.08)] shrink-0">
            <button
              type="button"
              onClick={() => setShuttleDrawerOpen((prev) => !prev)}
              className="w-full px-3 py-1.5 flex items-center justify-between text-[10.5px] font-semibold text-[#686B78] border-b border-[#F4F1EC] cursor-pointer hover:bg-[#FBF9F5]"
            >
              <span>
                {groupBasketLoaded
                  ? 'Hostel Group Basket · 3 Roommates'
                  : `Shuttle Basket · ${customShuttleEntries.reduce((s, i) => s + i.qty, 0)} items`}
              </span>
              {shuttleDrawerOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>

            <div className="p-2.5 space-y-2">
              {shuttleDrawerOpen && (
                <div className="space-y-1.5 text-[11px]">
                  {groupBasketLoaded ? (
                    <div className="rounded-lg bg-[#FBF9F5] border border-[#E5DDD3] px-2.5 py-1.5 space-y-1">
                      {GROUP_BASKET_PRESET.members.map((m) => (
                        <div key={m.name} className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span className="text-[#282C3F] truncate">
                            <strong>{m.name}</strong> · {m.room} — {m.item.name}
                          </span>
                          <span className="font-mono font-semibold text-[#282C3F] shrink-0">
                            ₹{m.item.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg bg-[#FBF9F5] border border-[#E5DDD3] px-2.5 py-1.5 space-y-1 max-h-20 overflow-y-auto">
                      {customShuttleEntries.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span className="text-[#282C3F] truncate">
                            {item.qty}× {item.name}
                          </span>
                          <span className="font-mono font-semibold text-[#282C3F] shrink-0">
                            ₹{item.price * item.qty}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[#686B78]">
                    <span>Items Subtotal</span>
                    <span className="font-mono text-[#282C3F]">₹{effectiveShuttleSubtotal}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#686B78]">
                    <span>Shuttle Delivery Fee (Flat batch rate)</span>
                    <span className="font-mono text-[#282C3F]">
                      {shuttleFeeWaived ? (
                        <span className="text-[#1BA672] font-semibold">
                          <span className="line-through text-[#686B78] mr-1">₹39</span>₹0
                        </span>
                      ) : (
                        `₹${effectiveShuttleFee}`
                      )}
                    </span>
                  </div>
                  <div className="pt-1 border-t border-[#F4F1EC] flex items-center justify-between font-bold text-[#282C3F]">
                    <span>Total: ₹{effectiveShuttleTotal}</span>
                    {splitMemberCount > 1 && (
                      <span className="text-[#E85D1A] text-[10.5px]">
                        Split Bill via UPI: ₹{perStudentAmount.toFixed(2)} / student
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onLockShuttleOrder}
                className="w-full py-2 rounded-xl bg-[#FC8019] hover:bg-[#E85D1A] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {splitMemberCount > 1
                  ? 'Lock Spot & Split via UPI'
                  : `Lock Spot in ${activeSlot.label} Van`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Toast inside mobile frame */}
        {toastMessage && (
          <div className="absolute bottom-4 left-3 right-3 z-30 rounded-xl bg-[#1BA672] text-white px-3 py-2 shadow-lg flex items-center gap-2 text-[11px] font-semibold trace-enter">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* In-Frame Modals */}
        {modalState && (
          <div className="absolute inset-0 z-40 bg-[#282C3F]/45 flex items-center justify-center p-4">
            <div className="w-full rounded-2xl bg-white border border-[#E5DDD3] p-4 shadow-xl space-y-3 text-center">
              <div className="flex justify-end -mb-2">
                <button
                  type="button"
                  onClick={onCloseModal}
                  className="p-1 rounded-full hover:bg-[#F4F1EC] text-[#686B78] cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* QR Pickup Token Modal */}
              {modalState.type === 'canteen_qr' && (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECF5F1] text-[#1BA672] text-[10.5px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ₹0-Fee Pre-Order Confirmed
                  </div>
                  <div>
                    <p className="text-[10.5px] uppercase tracking-wider text-[#686B78] font-semibold">
                      Pickup Token · {modalState.outletName}
                    </p>
                    <p className="text-[24px] font-extrabold font-mono text-[#282C3F] tracking-tight mt-0.5">
                      {modalState.tokenId}
                    </p>
                  </div>
                  <div className="flex justify-center py-1">
                    <QrCodeSvg value={modalState.tokenId} size={136} />
                  </div>
                  <p className="text-[11.5px] font-semibold text-[#282C3F]">
                    Ready in {modalState.waitMinutes} mins · Skip the counter queue
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF5EE] border border-[#FC8019]/30 text-[#E85D1A] text-[11px] font-bold">
                    <Award className="w-3.5 h-3.5" />
                    +15 Swiggy Student Rewards earned
                  </div>
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="w-full py-2 rounded-xl bg-[#282C3F] text-white text-[12px] font-bold cursor-pointer hover:bg-[#1e2230] transition-colors"
                  >
                    Done
                  </button>
                </>
              )}

              {/* Shuttle Lock & UPI Split Confirmation Modal */}
              {modalState.type === 'shuttle_confirm' && (
                <>
                  <div className="w-11 h-11 rounded-full bg-[#ECF5F1] text-[#1BA672] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[15px] font-extrabold text-[#282C3F]">
                      Spot Locked in {modalState.slotLabel} Van
                    </p>
                    <p className="text-[11.5px] text-[#686B78] mt-1">
                      Batch pool incremented to{' '}
                      <strong className="text-[#1BA672]">
                        {modalState.newBatchCount} / {CAMPUS_INFO.batchCapacity}
                      </strong>{' '}
                      ({Math.round((modalState.newBatchCount / CAMPUS_INFO.batchCapacity) * 100)}%)
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD3] p-3 text-left space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#686B78]">Total Basket</span>
                      <span className="font-mono font-bold text-[#282C3F]">₹{modalState.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#686B78]">UPI Split Requests</span>
                      <span className="font-semibold text-[#1BA672]">
                        {modalState.members > 1
                          ? `${modalState.members} sent (₹${modalState.perStudent.toFixed(2)} each)`
                          : 'Paid directly via UPI'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#686B78]">Drop Location</span>
                      <span className="font-semibold text-[#282C3F]">Approved Campus Drop Bay</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF5EE] border border-[#FC8019]/30 text-[#E85D1A] text-[11px] font-bold">
                    <Award className="w-3.5 h-3.5" />
                    +40 Student Rewards earned
                  </div>
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="w-full py-2 rounded-xl bg-[#FC8019] hover:bg-[#E85D1A] text-white text-[12px] font-bold cursor-pointer transition-colors"
                  >
                    Back to Shuttle Tracker
                  </button>
                </>
              )}

              {/* Night Pod Locker Unlock OTP Modal */}
              {modalState.type === 'pod_otp' && (
                <>
                  <div className="w-11 h-11 rounded-full bg-[#FFF5EE] text-[#FC8019] flex items-center justify-center mx-auto">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                      Night Pod Locker Unlocked
                    </p>
                    <p className="text-[13px] font-bold text-[#282C3F] mt-0.5">
                      {modalState.skuName} · Bay {modalState.bay}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FBF9F5] border-2 border-[#FC8019]/40 py-3 px-4">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#686B78]">
                      One-Time Locker PIN
                    </p>
                    <p className="text-[38px] font-extrabold font-mono tracking-[0.22em] text-[#282C3F] leading-tight mt-0.5">
                      4827
                    </p>
                  </div>
                  <p className="text-[11px] text-[#686B78] leading-snug">
                    Enter OTP on <strong className="text-[#282C3F]">{modalState.blockName}</strong> Pod keypad · Valid 10 PM – 2 AM
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#1BA672]">
                    Inventory synced · 1-tap MRP payment (₹{modalState.mrp}) complete
                  </p>
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="w-full py-2 rounded-xl bg-[#282C3F] text-white text-[12px] font-bold cursor-pointer hover:bg-[#1e2230] transition-colors"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
