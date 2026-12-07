import { useVynqe } from '../state/VynqeContext.jsx';

const NAV_BASE =
  "flex items-center gap-2.5 px-[13px] py-2.5 rounded-lg text-[12.5px] font-medium cursor-pointer transition-colors duration-150 border border-transparent";

const NAV_M2M = {
  inactive: `${NAV_BASE} text-[#797C82] hover:text-[#FF383C] hover:bg-[rgba(255,56,60,0.06)] hover:border-[rgba(255,56,60,0.18)]`,
  active: `${NAV_BASE} bg-[rgba(255,56,60,0.09)] border-[rgba(255,56,60,0.25)] text-[#FF383C] hover:bg-[rgba(255,56,60,0.12)] hover:border-[rgba(255,56,60,0.32)]`,
};

const NAV_RTB = {
  inactive: `${NAV_BASE} text-[#797C82] hover:text-[#256C98] hover:bg-[rgba(105,198,190,0.08)] hover:border-[rgba(53,162,179,0.20)]`,
  active: `${NAV_BASE} bg-[rgba(105,198,190,0.12)] border-[rgba(53,162,179,0.28)] text-[#256C98] hover:bg-[rgba(105,198,190,0.16)] hover:border-[rgba(53,162,179,0.34)] active:text-[#155B82]`,
};

export default function Sidebar({ onNavigate }) {
  const { activePage } = useVynqe();

  return (
    <aside
      id="vynqe-sidebar"
      className="w-full h-full border rounded-[14px] border-[#E4E4DF] p-4 flex flex-col gap-1 relative overflow-hidden"
    >
      {/* BACKGROUND 1 — m2m */}
      <div
        id="sidebar-bg-m2m"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700 ease-in-out"
        style={{ backgroundImage: "url('/bg.jpg')", opacity: activePage === 'rtb' ? 0 : 1 }}
      ></div>

      {/* BACKGROUND 2 — RTB */}
      <div
        id="sidebar-bg-rtb"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700 ease-in-out"
        style={{ backgroundImage: "url('/bg2.jpg')", opacity: activePage === 'rtb' ? 1 : 0 }}
      ></div>

      {/* DARK / GLASS OVERLAY */}
      <div className="absolute inset-0 pointer-events-none bg-[#FAFAF8]/10"></div>

      {/* CONTENT LAYER */}
      <div className="relative z-10 flex flex-col gap-1 h-full">
        {/* M2M */}
        <div
          className={activePage === 'm2m' ? NAV_M2M.active : NAV_M2M.inactive}
          data-page="m2m"
          onClick={() => onNavigate('m2m')}
        >
          <span>M2M Payment Protocol</span>
        </div>

        {/* RTB */}
        <div
          className={activePage === 'rtb' ? NAV_RTB.active : NAV_RTB.inactive}
          data-page="rtb"
          onClick={() => onNavigate('rtb')}
        >
          <span>RTB Auction Engine</span>
        </div>

        {/* DESCRIPTION */}
        <div className="mt-6 px-3 py-4 border border-[#E4E4DF] bg-[#F4F4F1] rounded-[14px] text-[11px] text-[#797C82] leading-relaxed">
          Set rules. Get a decision. Every verdict runs live.
        </div>

        {/* BOTTOM SPACE */}
        <div className="flex-1"></div>
      </div>
    </aside>
  );
}