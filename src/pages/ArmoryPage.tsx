import React, { useState } from 'react';
import { Coins, FlaskConical, Package, Shield, ShoppingCart } from 'lucide-react';
import { ItemIcon, RARITY_STYLES } from '../components/ItemIcon';
import { useGame } from '../context/GameContext';
import { ITEM_CATALOG } from '../data/initialData';
import { ArmorySlot, ItemCategory } from '../types/game';

const ARMORY_SLOTS: ArmorySlot[] = [
  'Uniform',
  'Helmet',
  'Tactical Suit',
  'Emblem',
  'Drone Cosmetic',
  'AI Companion',
  'Equipment',
  'Accessories',
];

export const ArmoryPage: React.FC = () => {
  const {
    state,
    expBonusPercent,
    scoreBonusPercent,
    equipItem,
    unequipSlot,
    useItem,
    sellItem,
    buyItem,
  } = useGame();

  const [tab, setTab] = useState<'armory' | 'inventory' | 'shop'>('armory');
  const [shopCat, setShopCat] = useState<'All' | ItemCategory>('All');
  const [inspectId, setInspectId] = useState<string>(ITEM_CATALOG[0].id);

  const ownedItems = state.inventory
    .map((entry) => ({
      entry,
      item: ITEM_CATALOG.find((i) => i.id === entry.itemId),
    }))
    .filter((x): x is { entry: { itemId: string; quantity: number }; item: NonNullable<typeof x.item> } =>
      Boolean(x.item)
    );

  const isEquipped = (id: string) => Object.values(state.player.equipped).includes(id);
  const inspected = ITEM_CATALOG.find((i) => i.id === inspectId) || ITEM_CATALOG[0];

  const shopList = ITEM_CATALOG.filter((i) => (shopCat === 'All' ? true : i.category === shopCat));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            ARMORY, INVENTORY & SHOP
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Trang bị khí tài học thuật, quản lý kho vật phẩm và mua sắm bằng Credits / Research Points.
          </p>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-[#0B1221] p-1 rounded-lg border border-slate-200 dark:border-cyan-500/20 self-start">
          <button
            onClick={() => setTab('armory')}
            className={`px-3 py-1.5 rounded text-xs font-display font-bold flex items-center gap-1.5 ${
              tab === 'armory' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> ARMORY
          </button>
          <button
            onClick={() => setTab('inventory')}
            className={`px-3 py-1.5 rounded text-xs font-display font-bold flex items-center gap-1.5 ${
              tab === 'inventory' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            <Package className="w-3.5 h-3.5" /> INVENTORY ({ownedItems.length})
          </button>
          <button
            onClick={() => setTab('shop')}
            className={`px-3 py-1.5 rounded text-xs font-display font-bold flex items-center gap-1.5 ${
              tab === 'shop' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" /> SHOP
          </button>
        </div>
      </div>

      {/* TAB 1: ARMORY 8-SLOT LOADOUT */}
      {tab === 'armory' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-[#0B1221] border border-cyan-500/30 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <span className="text-cyan-400 font-bold">ACTIVE LOADOUT TELEMETRY</span>
            <div className="flex gap-5">
              <span className="text-emerald-400">TOTAL EXP BONUS: +{expBonusPercent}%</span>
              <span className="text-amber-400">SCORE BONUS: +{scoreBonusPercent}%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {ARMORY_SLOTS.map((slot) => {
              const eqId = state.player.equipped[slot];
              const eqItem = ITEM_CATALOG.find((i) => i.id === eqId);
              const style = eqItem ? RARITY_STYLES[eqItem.rarity] : null;
              return (
                <div
                  key={slot}
                  className="p-4 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 flex flex-col justify-between gap-3 min-h-[130px]"
                >
                  <div className="text-[11px] font-mono text-slate-400 uppercase">{slot}</div>
                  {eqItem && style ? (
                    <>
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-lg border ${style.border} ${style.bg} ${style.text} flex items-center justify-center shrink-0`}>
                          <ItemIcon name={eqItem.icon} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {eqItem.name}
                          </div>
                          <div className="text-[11px] text-emerald-400 truncate">{eqItem.effect}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => unequipSlot(slot)}
                        className="text-xs font-mono text-rose-400 hover:underline text-left"
                      >
                        UNEQUIP
                      </button>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500">Slot trống · Trang bị tại Inventory</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY */}
      {tab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 h-fit">
            {ownedItems.map(({ entry, item }) => {
              const style = RARITY_STYLES[item.rarity];
              const equipped = isEquipped(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => setInspectId(item.id)}
                  className={`p-4 rounded-xl border cursor-pointer space-y-3 ${
                    inspectId === item.id
                      ? 'bg-cyan-500/10 border-cyan-400/60'
                      : 'bg-white dark:bg-[#0B1221] border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg border ${style.border} ${style.bg} ${style.text} flex items-center justify-center shrink-0`}>
                      <ItemIcon name={item.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className={style.text}>{item.rarity} · {item.category}</span>
                        <span className="text-slate-400">x{entry.quantity}</span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {item.name}
                      </div>
                      <div className="text-xs text-emerald-400 mt-0.5">{item.effect}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    {item.category === 'Consumable' || item.category === 'Title' || item.category === 'Boost' ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          useItem(item.id);
                        }}
                        className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-bold"
                      >
                        Use
                      </button>
                    ) : equipped ? (
                      <span className="text-xs font-mono text-cyan-400 font-bold">EQUIPPED</span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          equipItem(item.id);
                        }}
                        className="px-3 py-1 rounded bg-cyan-500 text-slate-950 text-xs font-bold"
                      >
                        Equip
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sellItem(item.id);
                      }}
                      className="text-xs font-mono text-slate-400 hover:text-amber-400"
                    >
                      Sell (+{item.sellCredits} CR)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-cyan-500/25 h-fit space-y-3">
            <div className="text-xs font-mono text-cyan-400">ITEM INSPECTION</div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {inspected.name}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {inspected.description}
            </p>
            <div className="text-xs font-mono space-y-1 pt-2 border-t border-white/10">
              <div className="flex justify-between">
                <span className="text-slate-400">CATEGORY</span>
                <span>{inspected.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">EFFECT</span>
                <span className="text-emerald-400">{inspected.effect}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">REQUIRED LV</span>
                <span>Lv.{inspected.requiredLevel}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SHOP */}
      {tab === 'shop' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['All', 'Uniform', 'Helmet', 'Tactical Suit', 'Drone Cosmetic', 'AI Companion', 'Consumable', 'Title'] as const).map(
                (c) => (
                  <button
                    key={c}
                    onClick={() => setShopCat(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap ${
                      shopCat === c
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'bg-white dark:bg-[#0B1221] text-slate-400 border border-white/10'
                    }`}
                  >
                    {c}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono font-bold">
              <span className="flex items-center gap-1 text-amber-400">
                <Coins className="w-4 h-4" /> {state.player.credits.toLocaleString()} CR
              </span>
              <span className="flex items-center gap-1 text-cyan-400">
                <FlaskConical className="w-4 h-4" /> {state.player.researchPoints.toLocaleString()} RP
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shopList.map((item) => {
              const style = RARITY_STYLES[item.rarity];
              const canBuy =
                state.player.credits >= item.priceCredits &&
                (!item.priceRp || state.player.researchPoints >= item.priceRp);
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-white/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg border ${style.border} ${style.bg} ${style.text} flex items-center justify-center shrink-0`}>
                        <ItemIcon name={item.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-[11px] font-mono ${style.text}`}>
                          {item.rarity} · {item.category}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          {item.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">{item.description}</p>
                    <div className="text-xs text-emerald-400 font-medium mt-2">{item.effect}</div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <div className="font-mono text-xs font-bold">
                      <span className="text-amber-400">{item.priceCredits} CR</span>
                      {item.priceRp && <span className="text-cyan-400 ml-2">+{item.priceRp} RP</span>}
                    </div>
                    <button
                      disabled={!canBuy}
                      onClick={() => buyItem(item)}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 text-xs font-bold"
                    >
                      {canBuy ? 'Purchase' : 'Không đủ'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
