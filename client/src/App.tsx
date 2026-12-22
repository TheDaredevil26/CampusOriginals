import React, { useEffect, useState } from 'react';
import { MeshBackground } from './components/glass/MeshBackground';
import { DemoBar } from './components/DemoBar';
import { ToastContainer } from './components/toast/ToastContainer';
import { PhoneFrame } from './components/glass/PhoneFrame';
import { ComponentGallery } from './screens/ComponentGallery';
import { StudentHome } from './screens/student/StudentHome';
import { ComboBuilder } from './screens/student/ComboBuilder';
import { VoteFeed } from './screens/student/VoteFeed';
import { RankLeaderboard } from './screens/student/RankLeaderboard';
import { OrderCheckout } from './screens/student/OrderCheckout';
import { CreatorProfile } from './screens/student/CreatorProfile';
import { RestaurantConsole } from './screens/restaurant/RestaurantConsole';
import { SwiggyImpactView } from './screens/impact/SwiggyImpactView';
import { useAppStore } from './store/useAppStore';

export const App: React.FC = () => {
  const role = useAppStore((s) => s.role);
  const loading = useAppStore((s) => s.loading);
  const splitView = useAppStore((s) => s.splitView);
  const studentTab = useAppStore((s) => s.studentTab);
  const setStudentTab = useAppStore((s) => s.setStudentTab);
  const orderComboId = useAppStore((s) => s.orderComboId);
  const openOrderCombo = useAppStore((s) => s.openOrderCombo);
  const fetchState = useAppStore((s) => s.fetchState);
  const hydrate = useAppStore((s) => s.hydrate);
  const [builderOutletId, setBuilderOutletId] = useState('o1');

  useEffect(() => {
    fetchState();
    const ev = new EventSource('/api/events');
    ev.addEventListener('state', (e) => {
      try {
        const next = JSON.parse((e as MessageEvent).data);
        hydrate(next);
      } catch {
        // ignore malformed SSE
      }
    });
    return () => ev.close();
  }, [fetchState, hydrate]);

  const renderStudent = () => (
    <PhoneFrame
      activeTab={studentTab}
      onTabChange={(tab) => {
        openOrderCombo(null);
        setStudentTab(tab);
      }}
    >
      {orderComboId ? (
        <OrderCheckout />
      ) : (
        <>
          {studentTab === 'home' && (
            <StudentHome
              onSelectOutletForBuild={(id) => {
                setBuilderOutletId(id);
                setStudentTab('build');
              }}
            />
          )}
          {studentTab === 'build' && (
            <ComboBuilder
              selectedOutletId={builderOutletId}
              onOutletChange={setBuilderOutletId}
            />
          )}
          {studentTab === 'vote' && <VoteFeed />}
          {studentTab === 'rank' && <RankLeaderboard />}
          {studentTab === 'me' && <CreatorProfile />}
        </>
      )}
    </PhoneFrame>
  );

  if (loading) {
    return (
      <div className="min-h-screen pb-10">
        <MeshBackground />
        <DemoBar />
        <div className="mx-auto max-w-[1280px] px-4 mt-8 grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-4 h-64 rounded-[20px] shimmer" />
          <div className="col-span-12 md:col-span-8 h-64 rounded-[20px] shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-10">
      <MeshBackground />
      <DemoBar />
      <ToastContainer />

      <main className="mt-6 px-4">
        {role === 'gallery' && !splitView && <ComponentGallery />}

        {splitView && (
          <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row items-start justify-center gap-6">
            {renderStudent()}
            <div className="flex-1 min-w-0">
              {role === 'impact' ? <SwiggyImpactView /> : <RestaurantConsole />}
            </div>
          </div>
        )}

        {!splitView && role === 'student' && (
          <div className="flex justify-center">{renderStudent()}</div>
        )}

        {!splitView && role === 'restaurant' && <RestaurantConsole />}

        {!splitView && role === 'impact' && <SwiggyImpactView />}
      </main>
    </div>
  );
};

export default App;
