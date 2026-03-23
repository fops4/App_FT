import Sidebar from '../components/Sidebar'
import TopBar from '../components/TopBar'
import AlertesBanner from '../components/AlertesBanner'

export default function Layout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <AlertesBanner />
        <div className="page-body">{children}</div>
      </div>
    </div>
  )
}
