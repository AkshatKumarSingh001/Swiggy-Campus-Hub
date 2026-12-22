import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, Award, ShieldCheck, MapPin, Database, Terminal } from 'lucide-react';
import MobilePrototype from './components/MobilePrototype';
import McpInspector from './components/McpInspector';
import {
  CAMPUS_INFO,
  CANTEEN_OUTLETS,
  SHUTTLE_SLOTS,
  HOSTEL_BLOCKS,
  INITIAL_POD_INVENTORY,
  INITIAL_MCP_LOGS,
  GROUP_BASKET_PRESET,
  formatCountdown,
  formatClockNow,
} from './data/campusData';

function cloneInventory(inv) {
  return {
    'boys-1': inv['boys-1'].map((item) => ({ ...item })),
    'girls-1': inv['girls-1'].map((item) => ({ ...item })),
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('canteen');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiBanner, setAiBanner] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showMcpInspector, setShowMcpInspector] = useState(false);
  const [expandedOutletId, setExpandedOutletId] = useState('ub');
  const [canteenCart, setCanteenCart] = useState({});
  const [activeSlotId, setActiveSlotId] = useState('sat-6');
  const [batchCount, setBatchCount] = useState(CAMPUS_INFO.initialBatchCount);
  const [cutoffSeconds, setCutoffSeconds] = useState(CAMPUS_INFO.initialCutoffSeconds);
  const [groupBasketLoaded, setGroupBasketLoaded] = useState(false);
  const [shuttleCart, setShuttleCart] = useState({});
  const [activeBlockId, setActiveBlockId] = useState('boys-1');
  const [podInventory, setPodInventory] = useState(() => cloneInventory(INITIAL_POD_INVENTORY));
  const [rewardPoints, setRewardPoints] = useState(CAMPUS_INFO.initialRewards);
  const [redeemedRewards, setRedeemedRewards] = useState([]);
  const [shuttleFeeWaived, setShuttleFeeWaived] = useState(false);
  const [mcpLogs, setMcpLogs] = useState(INITIAL_MCP_LOGS);
  const [activeTool, setActiveTool] = useState(null);
  const [modalState, setModalState] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const reqCounterRef = useRef(1);
  const toolTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const aiTimerRef = useRef(null);

  // Live ticking cutoff countdown timer (starts at 01:42:10)
  useEffect(() => {
    const interval = setInterval(() => {
      setCutoffSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toolTimerRef.current) clearTimeout(toolTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 2800);
  }, []);

  const fireMcpCall = useCallback(
    ({ toolName, extendsServer, extendsLabel, args, result, summary, latencyMs }) => {
      reqCounterRef.current += 1;
      const reqId = `req_${String(reqCounterRef.current).padStart(2, '0')}`;
      const latency = latencyMs || 95 + ((reqCounterRef.current * 37) % 110);

      // Highlight firing tool pill in Swiggy Orange for 1.5s
      setActiveTool(toolName);
      if (toolTimerRef.current) clearTimeout(toolTimerRef.current);
      toolTimerRef.current = setTimeout(() => {
        setActiveTool((curr) => (curr === toolName ? null : curr));
      }, 1500);

      const newEntry = {
        id: reqId,
        timestamp: formatClockNow(),
        latencyMs: latency,
        toolName,
        extendsServer,
        extendsLabel,
        summary,
        payload: {
          jsonrpc: '2.0',
          id: reqId,
          method: 'tools/call',
          params: {
            name: toolName,
            extends_server: extendsServer,
            arguments: args,
          },
          result,
        },
      };

      setMcpLogs((prev) => [newEntry, ...prev.slice(0, 29)]);
    },
    []
  );

  // Switch tab handler (opening Shuttle fires check_batch_pool)
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'shuttle') {
      const slot = SHUTTLE_SLOTS.find((s) => s.id === activeSlotId) || SHUTTLE_SLOTS[0];
      const slotLocked = Math.min(
        CAMPUS_INFO.batchCapacity,
        Math.max(1, batchCount + slot.lockedOrdersOffset)
      );
      fireMcpCall({
        toolName: 'check_batch_pool',
        extendsServer: 'https://mcp.swiggy.com/food',
        extendsLabel: 'mcp.swiggy.com/food',
        summary: `${slot.label} pool checked · ${slotLocked}/${CAMPUS_INFO.batchCapacity} locked`,
        latencyMs: 112,
        args: {
          campus_pincode: CAMPUS_INFO.pincode,
          slot: slot.label,
          hubs: ['Sehore (27km)', 'Bhopal (60km)'],
        },
        result: {
          status: slot.id === 'sat-6' || slotLocked >= 40 ? 'CONFIRMED' : 'FILLING',
          locked_orders: slotLocked,
          capacity: CAMPUS_INFO.batchCapacity,
          min_threshold: CAMPUS_INFO.batchMinThreshold,
          cutoff_remaining: formatCountdown(cutoffSeconds),
          flat_student_fee_inr: shuttleFeeWaived ? 0 : CAMPUS_INFO.shuttleFlatFee,
        },
      });
    }
  };

  // Feature A: Global AI Cravings Search (with subtle consumer loading cue)
  const handleAiSearch = (query) => {
    setSearchQuery(query);
    setAiLoading(true);
    setAiBanner('');
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);

    fireMcpCall({
      toolName: 'search_campus_menus',
      extendsServer: 'https://mcp.swiggy.com/food',
      extendsLabel: 'mcp.swiggy.com/food',
      summary: `AI cravings query matched 3 Shuttle meals under ₹250`,
      latencyMs: 142,
      args: {
        geofence: CAMPUS_INFO.pincode,
        max_price: 250,
        slot: 'Sat 6:00 PM',
        mode: 'shuttle',
        query,
      },
      result: {
        matched_count: 3,
        slot: 'Sat 6:00 PM (Bhopal & Sehore)',
        packaging_filter: 'travel_resilient',
        recommendations: [
          { restaurant: 'Bhopal Biryani House', dish: 'Hyderabadi Chicken Biryani', price_inr: 240, hub: 'Bhopal (60km)' },
          { restaurant: 'Crust & Fire Pizza', dish: 'Farmhouse Medium Pizza', price_inr: 235, hub: 'Sehore (27km)' },
          { restaurant: 'Burger Barn', dish: 'Crispy Peri-Peri Burger Combo', price_inr: 195, hub: 'Bhopal (60km)' },
        ],
      },
    });

    aiTimerRef.current = setTimeout(() => {
      setAiLoading(false);
      setActiveTab('shuttle');
      setActiveSlotId('sat-6');
      setAiBanner('3 travel-resilient meals under ₹250 found for Sat 6:00 PM Shuttle');
    }, 680);
  };

  // Feature B: Canteen outlet expand fires search_campus_menus (mode: canteen)
  const handleToggleOutlet = (outletId) => {
    const nextId = expandedOutletId === outletId ? null : outletId;
    setExpandedOutletId(nextId);
    if (nextId) {
      const outlet = CANTEEN_OUTLETS.find((o) => o.id === nextId);
      fireMcpCall({
        toolName: 'search_campus_menus',
        extendsServer: 'https://mcp.swiggy.com/food',
        extendsLabel: 'mcp.swiggy.com/food',
        summary: `${outlet.name} menu loaded · ${outlet.waitMinutes} min wait (${outlet.status})`,
        latencyMs: 89,
        args: {
          geofence: CAMPUS_INFO.pincode,
          mode: 'canteen',
          outlet_id: outlet.id,
          outlet_name: outlet.name,
        },
        result: {
          outlet: outlet.name,
          status: outlet.status.toUpperCase(),
          wait_minutes: outlet.waitMinutes,
          convenience_fee_inr: 0,
          items_available: outlet.items.length,
        },
      });
    }
  };

  const handleUpdateCanteenCart = (item, delta) => {
    setCanteenCart((prev) => {
      const next = Math.max(0, (prev[item.id] || 0) + delta);
      return { ...prev, [item.id]: next };
    });
  };

  const handlePlaceCanteenOrder = () => {
    const allItems = CANTEEN_OUTLETS.flatMap((o) => o.items);
    const orderedEntries = Object.entries(canteenCart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ item: allItems.find((i) => i.id === id), qty }))
      .filter((e) => e.item);

    const primaryOutletId = orderedEntries[0]?.item.outletId || 'ub';
    const outlet = CANTEEN_OUTLETS.find((o) => o.id === primaryOutletId) || CANTEEN_OUTLETS[0];
    const subtotal = orderedEntries.reduce((s, e) => s + e.item.price * e.qty, 0);

    fireMcpCall({
      toolName: 'build_pooled_cart',
      extendsServer: 'https://mcp.swiggy.com/food',
      extendsLabel: 'mcp.swiggy.com/food',
      summary: `₹0-fee pre-order confirmed · Token ${outlet.defaultToken} · +15 pts`,
      latencyMs: 124,
      args: {
        mode: 'canteen_skip_queue',
        campus_pincode: CAMPUS_INFO.pincode,
        outlet: outlet.name,
        student_fee_inr: 0,
        items_count: orderedEntries.reduce((s, e) => s + e.qty, 0),
        subtotal_inr: subtotal,
      },
      result: {
        status: 'TOKEN_ISSUED',
        pickup_token: outlet.defaultToken,
        ready_in_minutes: outlet.waitMinutes,
        convenience_fee_inr: 0,
        rewards_earned_pts: 15,
      },
    });

    setRewardPoints((pts) => pts + 15);
    setCanteenCart({});
    setModalState({
      type: 'canteen_qr',
      outletName: outlet.name,
      tokenId: outlet.defaultToken,
      waitMinutes: outlet.waitMinutes,
    });
  };

  // Feature C: Shuttle slot select & refresh
  const handleSelectSlot = (slotId) => {
    setActiveSlotId(slotId);
    const slot = SHUTTLE_SLOTS.find((s) => s.id === slotId) || SHUTTLE_SLOTS[0];
    const slotLocked = Math.min(
      CAMPUS_INFO.batchCapacity,
      Math.max(1, batchCount + slot.lockedOrdersOffset)
    );
    fireMcpCall({
      toolName: 'check_batch_pool',
      extendsServer: 'https://mcp.swiggy.com/food',
      extendsLabel: 'mcp.swiggy.com/food',
      summary: `Switched slot to ${slot.label} · ${slotLocked}/${CAMPUS_INFO.batchCapacity} locked`,
      latencyMs: 104,
      args: {
        campus_pincode: CAMPUS_INFO.pincode,
        slot: slot.label,
        hubs: ['Sehore (27km)', 'Bhopal (60km)'],
      },
      result: {
        status: slot.id === 'sat-6' || slotLocked >= 40 ? 'CONFIRMED' : 'FILLING',
        locked_orders: slotLocked,
        capacity: CAMPUS_INFO.batchCapacity,
        min_threshold: CAMPUS_INFO.batchMinThreshold,
        cutoff_remaining: formatCountdown(cutoffSeconds),
        flat_student_fee_inr: shuttleFeeWaived ? 0 : CAMPUS_INFO.shuttleFlatFee,
      },
    });
  };

  const handleRefreshBatchPool = () => {
    const slot = SHUTTLE_SLOTS.find((s) => s.id === activeSlotId) || SHUTTLE_SLOTS[0];
    const slotLocked = Math.min(
      CAMPUS_INFO.batchCapacity,
      Math.max(1, batchCount + slot.lockedOrdersOffset)
    );
    fireMcpCall({
      toolName: 'check_batch_pool',
      extendsServer: 'https://mcp.swiggy.com/food',
      extendsLabel: 'mcp.swiggy.com/food',
      summary: `Refreshed ${slot.label} van pool · ${slotLocked}/${CAMPUS_INFO.batchCapacity} orders`,
      latencyMs: 96,
      args: {
        campus_pincode: CAMPUS_INFO.pincode,
        slot: slot.label,
        force_refresh: true,
        hubs: ['Sehore (27km)', 'Bhopal (60km)'],
      },
      result: {
        status: slot.id === 'sat-6' || slotLocked >= 40 ? 'CONFIRMED' : 'FILLING',
        locked_orders: slotLocked,
        capacity: CAMPUS_INFO.batchCapacity,
        min_threshold: CAMPUS_INFO.batchMinThreshold,
        cutoff_remaining: formatCountdown(cutoffSeconds),
        flat_student_fee_inr: shuttleFeeWaived ? 0 : CAMPUS_INFO.shuttleFlatFee,
      },
    });
    showToast(`Pool synced: ${slotLocked}/${CAMPUS_INFO.batchCapacity} orders locked`);
  };

  const handleToggleGroupBasket = () => {
    const nextState = !groupBasketLoaded;
    setGroupBasketLoaded(nextState);
    if (nextState) {
      setShuttleCart({});
      showToast('Loaded 3-roommate basket (₹610 subtotal)');
    }
  };

  const handleUpdateShuttleCart = (item, delta) => {
    if (groupBasketLoaded) {
      setGroupBasketLoaded(false);
    }
    setShuttleCart((prev) => {
      const next = Math.max(0, (prev[item.id] || 0) + delta);
      return { ...prev, [item.id]: next };
    });
  };

  const handleLockShuttleOrder = () => {
    const slot = SHUTTLE_SLOTS.find((s) => s.id === activeSlotId) || SHUTTLE_SLOTS[0];
    const isGroup = groupBasketLoaded;
    const members = isGroup ? GROUP_BASKET_PRESET.members.length : 1;
    const fee = shuttleFeeWaived ? 0 : CAMPUS_INFO.shuttleFlatFee;

    let subtotal = GROUP_BASKET_PRESET.subtotal;
    if (!isGroup) {
      const priceMap = {
        'bb-1': 240,
        'bb-2': 210,
        'cf-1': 235,
        'cf-2': 120,
        'bg-1': 195,
        'bg-2': 220,
      };
      subtotal = Object.entries(shuttleCart).reduce(
        (sum, [id, qty]) => sum + (priceMap[id] || 0) * qty,
        0
      );
    }

    const total = subtotal + fee;
    const perStudent = Number((total / members).toFixed(2));
    const nextBatchCount = Math.min(CAMPUS_INFO.batchCapacity, batchCount + 1);
    const nextSlotCount = Math.min(
      CAMPUS_INFO.batchCapacity,
      Math.max(1, nextBatchCount + slot.lockedOrdersOffset)
    );

    fireMcpCall({
      toolName: 'build_pooled_cart',
      extendsServer: 'https://mcp.swiggy.com/food',
      extendsLabel: 'mcp.swiggy.com/food',
      summary: isGroup
        ? `Locked ${slot.label} · 3-way UPI split ₹${perStudent}/student · Batch ${nextSlotCount}/50`
        : `Locked ${slot.label} order · Total ₹${total} · Batch ${nextSlotCount}/50`,
      latencyMs: 158,
      args: {
        campus_pincode: CAMPUS_INFO.pincode,
        slot: slot.label,
        split_upi: members > 1,
        members,
        subtotal_inr: subtotal,
        shuttle_fee: fee,
      },
      result: {
        status: 'BATCH_SPOT_LOCKED',
        van_pool_count: `${nextSlotCount}/${CAMPUS_INFO.batchCapacity}`,
        total_inr: total,
        per_student_upi_inr: perStudent,
        upi_requests_sent: members > 1 ? ['Aarav · Room 402', 'Rohan · Room 402'] : [],
        drop_bay: 'Approved Campus Drop Bay',
        rewards_earned_pts: 40,
      },
    });

    setBatchCount(nextBatchCount);
    setRewardPoints((pts) => pts + 40);
    setModalState({
      type: 'shuttle_confirm',
      slotLabel: slot.label,
      newBatchCount: nextSlotCount,
      total,
      members,
      perStudent,
    });
  };

  // Feature D: Night Pod Unlock OTP & Rewards Redemption
  const handleUnlockPodSnack = (sku) => {
    const block = HOSTEL_BLOCKS.find((b) => b.id === activeBlockId) || HOSTEL_BLOCKS[0];
    const remaining = Math.max(0, sku.stock - 1);

    setPodInventory((prev) => ({
      ...prev,
      [activeBlockId]: prev[activeBlockId].map((item) =>
        item.id === sku.id ? { ...item, stock: remaining } : item
      ),
    }));

    fireMcpCall({
      toolName: 'sync_pod_and_rewards',
      extendsServer: 'https://mcp.swiggy.com/im',
      extendsLabel: 'mcp.swiggy.com/im',
      summary: `Night Pod OTP 4827 issued · ${sku.name} (${remaining} left)`,
      latencyMs: 108,
      args: {
        action: 'unlock_pod_locker',
        pod_id: block.podId,
        hostel_block: block.name,
        sku_id: sku.id,
        sku_name: sku.name,
        mrp_inr: sku.mrp,
      },
      result: {
        status: 'LOCKER_OTP_GENERATED',
        otp_code: '4827',
        locker_bay: sku.bay,
        valid_window: '10:00 PM - 02:00 AM',
        rider_cost_inr: 0,
        updated_stock: remaining,
      },
    });

    setModalState({
      type: 'pod_otp',
      skuName: sku.name,
      bay: sku.bay,
      mrp: sku.mrp,
      blockName: block.name,
    });
  };

  const handleRedeemReward = (offer) => {
    if (redeemedRewards.includes(offer.id) || rewardPoints < offer.pointsCost) return;
    const nextPoints = rewardPoints - offer.pointsCost;
    setRewardPoints(nextPoints);
    setRedeemedRewards((prev) => [...prev, offer.id]);
    if (offer.id === 'shuttle-waiver') {
      setShuttleFeeWaived(true);
    }

    fireMcpCall({
      toolName: 'sync_pod_and_rewards',
      extendsServer: 'https://mcp.swiggy.com/dineout',
      extendsLabel: 'mcp.swiggy.com/dineout',
      summary: `Redeemed ${offer.pointsCost} pts → ${offer.title}`,
      latencyMs: 131,
      args: {
        action: 'redeem_student_reward',
        student_email: CAMPUS_INFO.email,
        reward_id: offer.id,
        points_spent: offer.pointsCost,
      },
      result: {
        status: 'REWARD_APPLIED',
        reward_title: offer.title,
        points_balance: nextPoints,
        partner_server: offer.extendsServer,
      },
    });

    showToast(`Applied: ${offer.title}`);
  };

  // Reset Demo button for clean re-recording
  const handleResetDemo = () => {
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    setAiLoading(false);
    setActiveTab('canteen');
    setSearchQuery('');
    setAiBanner('');
    setExpandedOutletId('ub');
    setCanteenCart({});
    setActiveSlotId('sat-6');
    setBatchCount(CAMPUS_INFO.initialBatchCount);
    setCutoffSeconds(CAMPUS_INFO.initialCutoffSeconds);
    setGroupBasketLoaded(false);
    setShuttleCart({});
    setActiveBlockId('boys-1');
    setPodInventory(cloneInventory(INITIAL_POD_INVENTORY));
    setRewardPoints(CAMPUS_INFO.initialRewards);
    setRedeemedRewards([]);
    setShuttleFeeWaived(false);
    setMcpLogs(INITIAL_MCP_LOGS);
    setActiveTool(null);
    setModalState(null);
    reqCounterRef.current = 1;
    showToast('Demo state reset (Batch 38/50)');
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#FBF9F5] text-[#282C3F]">
      {/* Full-Width Top Bar (56px height) */}
      <header className="h-[56px] shrink-0 bg-white border-b border-[#E5DDD3] px-3.5 lg:px-4 flex items-center justify-between gap-2 z-20 overflow-hidden">
        {/* Left: Wordmark + Pilot Pill */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <div className="w-7.5 h-7.5 rounded-lg bg-[#FC8019] flex items-center justify-center shrink-0">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2C7.8 2 4.5 5.3 4.5 9.4C4.5 14.3 10.6 20.6 11.4 21.4C11.7 21.8 12.3 21.8 12.6 21.4C13.4 20.6 19.5 14.3 19.5 9.4C19.5 5.3 16.2 2 12 2ZM12 12.6C10.2 12.6 8.8 11.2 8.8 9.4C8.8 7.6 10.2 6.2 12 6.2C13.8 6.2 15.2 7.6 15.2 9.4C15.2 11.2 13.8 12.6 12 12.6Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <h1
              className="text-[15px] font-extrabold tracking-tight text-[#282C3F] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Swiggy Campus Hub
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF5EE] border border-[#FC8019]/30 text-[#E85D1A] text-[10.5px] font-semibold whitespace-nowrap shrink-0">
              <MapPin className="w-3 h-3 shrink-0" />
              VIT Bhopal Pilot · Geofence 466114
            </span>
          </div>
        </div>

        {/* Center: Verified Email + Live Student Rewards */}
        <div className="hidden lg:flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#ECF5F1] border border-[#1BA672]/25 text-[#1BA672] text-[10.5px] font-semibold whitespace-nowrap">
            <ShieldCheck className="w-3 h-3 shrink-0" />
            Verified {CAMPUS_INFO.emailDomain}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FBF9F5] border border-[#E5DDD3] text-[#282C3F] text-[10.5px] font-semibold whitespace-nowrap">
            <Award className="w-3 h-3 text-[#FC8019] shrink-0" />
            Student Rewards: <span className="font-mono text-[#E85D1A]">{rewardPoints} pts</span>
          </span>
        </div>

        {/* Right: Transparency Badge + Judge Mode MCP Toggle + Reset Demo */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F1EC] border border-[#E5DDD3] text-[#686B78] text-[10px] font-medium whitespace-nowrap">
            <Database className="w-3 h-3 text-[#686B78] shrink-0" />
            Simulated Campus Data · Swiggy MCP Schema
          </span>

          {/* Quiet pill toggle: MCP Inspector · Judge Mode */}
          <button
            type="button"
            onClick={() => setShowMcpInspector((prev) => !prev)}
            aria-expanded={showMcpInspector}
            aria-controls="mcp-inspector-drawer"
            title={showMcpInspector ? 'Return to Student Mode' : 'Open Live Swiggy MCP Trace drawer'}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[10.5px] font-medium whitespace-nowrap cursor-pointer transition-all duration-200 ${
              showMcpInspector
                ? 'bg-[#FFF5EE] border-[#FC8019] text-[#E85D1A]'
                : 'bg-[#F4F1EC] border-[#E5DDD3] text-[#686B78] hover:border-[#FC8019]/50 hover:text-[#282C3F]'
            }`}
          >
            <Terminal className={`w-3 h-3 shrink-0 ${showMcpInspector ? 'text-[#FC8019]' : 'text-[#686B78]'}`} />
            <span>MCP Inspector</span>
            <span className="text-[#D8CFC4]">·</span>
            <span className={showMcpInspector ? 'font-semibold text-[#E85D1A]' : 'text-[#686B78]'}>
              Judge Mode
            </span>
            {showMcpInspector && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1BA672] ml-0.5 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#FFF5EE] border border-[#E5DDD3] hover:border-[#FC8019] text-[#282C3F] hover:text-[#E85D1A] text-[10.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            Reset Demo
          </button>
        </div>
      </header>

      {/* Main Viewport: Student Mode (centered mobile) <-> Judge Mode (44/56 split-screen) */}
      <main className="relative flex-1 flex min-h-0 overflow-hidden bg-[#FBF9F5]">
        <div
          className={`h-full min-h-0 bg-[#FBF9F5] flex flex-col shrink-0 transition-[width] duration-300 ease-out ${
            showMcpInspector ? 'w-full lg:w-[44%]' : 'w-full'
          }`}
        >
          <MobilePrototype
            activeTab={activeTab}
            onTabChange={handleTabChange}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            aiBanner={aiBanner}
            aiLoading={aiLoading}
            onAiSearch={handleAiSearch}
            onClearAiBanner={() => setAiBanner('')}
            expandedOutletId={expandedOutletId}
            onToggleOutlet={handleToggleOutlet}
            canteenCart={canteenCart}
            onUpdateCanteenCart={handleUpdateCanteenCart}
            onPlaceCanteenOrder={handlePlaceCanteenOrder}
            activeSlotId={activeSlotId}
            onSelectSlot={handleSelectSlot}
            batchCount={batchCount}
            cutoffSeconds={cutoffSeconds}
            onRefreshBatchPool={handleRefreshBatchPool}
            groupBasketLoaded={groupBasketLoaded}
            onToggleGroupBasket={handleToggleGroupBasket}
            shuttleCart={shuttleCart}
            onUpdateShuttleCart={handleUpdateShuttleCart}
            shuttleFeeWaived={shuttleFeeWaived}
            onLockShuttleOrder={handleLockShuttleOrder}
            activeBlockId={activeBlockId}
            onSelectBlock={setActiveBlockId}
            podInventory={podInventory}
            onUnlockPodSnack={handleUnlockPodSnack}
            rewardPoints={rewardPoints}
            redeemedRewards={redeemedRewards}
            onRedeemReward={handleRedeemReward}
            modalState={modalState}
            onCloseModal={() => setModalState(null)}
            toastMessage={toastMessage}
          />
        </div>

        {/* Slide-Out Right Drawer: Live Swiggy MCP Orchestration Layer */}
        <aside
          id="mcp-inspector-drawer"
          aria-hidden={!showMcpInspector}
          className={`h-full min-h-0 overflow-hidden transition-[width,opacity,transform] duration-300 ease-out lg:static fixed inset-y-[56px] right-0 z-30 ${
            showMcpInspector
              ? 'w-full max-w-[780px] lg:max-w-none lg:w-[56%] opacity-100 translate-x-0 shadow-[-8px_0_24px_rgba(40,44,63,0.12)] lg:shadow-none'
              : 'w-0 lg:w-0 opacity-0 translate-x-full pointer-events-none'
          }`}
        >
          <div className="h-full w-screen max-w-[780px] lg:w-[56vw] lg:max-w-none min-h-0">
            <McpInspector
              logs={mcpLogs}
              activeTool={activeTool}
              onClearLogs={() => setMcpLogs([])}
              onClose={() => setShowMcpInspector(false)}
            />
          </div>
        </aside>
      </main>
    </div>
  );
}
