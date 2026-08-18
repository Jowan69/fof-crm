import { StoreProvider } from './state/store';
import { useHashRoute } from './hooks/useHashRoute';
import { Nav } from './components/Nav';
import { Overview } from './pages/Overview';
import { AllMembers } from './pages/AllMembers';
import { MemberDetail } from './pages/MemberDetail';
import { FollowUps } from './pages/FollowUps';
import { NewMembers } from './pages/NewMembers';
import { HighlyActive } from './pages/HighlyActive';
import { AtRiskDormant } from './pages/AtRiskDormant';
import { AiAssistant } from './pages/AiAssistant';
import { Help } from './pages/Help';

function Content() {
  const [route, navigate] = useHashRoute();

  let page;
  switch (route.page) {
    case 'overview':
      page = <Overview navigate={navigate} />;
      break;
    case 'members':
      page = <AllMembers navigate={navigate} />;
      break;
    case 'member':
      page = route.id ? <MemberDetail id={route.id} navigate={navigate} /> : <AllMembers navigate={navigate} />;
      break;
    case 'followups':
      page = <FollowUps navigate={navigate} />;
      break;
    case 'new':
      page = <NewMembers navigate={navigate} />;
      break;
    case 'highly-active':
      page = <HighlyActive navigate={navigate} />;
      break;
    case 'at-risk':
      page = <AtRiskDormant navigate={navigate} />;
      break;
    case 'ai':
      page = <AiAssistant navigate={navigate} />;
      break;
    case 'help':
      page = <Help />;
      break;
    default:
      page = <Overview navigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Nav route={route} navigate={navigate} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{page}</main>
      <footer className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-neutral-400 sm:px-6">
        Friends of Finance CRM — demo app, in-memory session state only. See the Help tab for details.
      </footer>
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <Content />
    </StoreProvider>
  );
}

export default App;
