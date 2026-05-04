import { Switch, Route } from 'wouter';
import './styles.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import BrandIntel from './pages/BrandIntel';
import Brands from './pages/Brands';
import Content from './pages/Content';
import AiIdeas from './pages/AiIdeas';
import InfluencerHub from './pages/InfluencerHub';
import Reports from './pages/Reports';
import CalendarPage from './pages/Calendar';

export default function App() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, minHeight: '100vh', overflow: 'auto' }}>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/brand-intel" component={BrandIntel} />
          <Route path="/brands" component={Brands} />
          <Route path="/content" component={Content} />
          <Route path="/ai-ideas" component={AiIdeas} />
          <Route path="/influencers" component={InfluencerHub} />
          <Route path="/reports" component={Reports} />
          <Route path="/calendar" component={CalendarPage} />
          <Route>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--color-border)' }}>404</div>
              <div style={{ color: 'var(--color-text-muted)' }}>페이지를 찾을 수 없습니다.</div>
            </div>
          </Route>
        </Switch>
      </main>
    </div>
  );
}
