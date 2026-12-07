import { useVynqe } from './state/VynqeContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import CenterColumn from './components/CenterColumn.jsx';

export default function App() {
  const { setActivePage } = useVynqe();

  return (
    <div id="app" className="h-screen flex flex-col overflow-hidden px-4">
      <div id="header-slot">
        <Header />
      </div>

      <main className="flex-1 min-h-0 overflow-hidden flex flex-col py-3.5">
        {/* Sidebar removed (Task 6) — nav moved into Header (Task 7).
            Grid drops from 3 columns to 2: center content + control panel. */}
        <div className="flex-1 min-h-0 grid grid-cols-[1fr_290px] max-[1180px]:grid-cols-[1fr_260px] grid-rows-[minmax(0,1fr)] gap-4 items-stretch">
          <CenterColumn />

          <div id="control-slot" className="min-w-0 min-h-0 h-full">
            <ControlPanel />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}