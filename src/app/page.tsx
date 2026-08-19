'use client';

import { useState, useEffect } from 'react';
import { Briefcase, LayoutDashboard, Users, LineChart, Settings, Plus, Search, UserCheck, Handshake, IndianRupee, CheckCircle2, X, Filter, Bell, Shield, CreditCard } from 'lucide-react';

type Creator = {
  id: string;
  name: string;
  niche: string;
  followerCount: number;
};

type Deal = {
  id: string;
  brandName: string;
  dealValue: number;
  status: string;
  creatorId: string;
  createdAt: string;
  creator?: Creator;
};

// Helper for generic avatar colors
const getAvatarColor = (name: string) => {
  const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#d946ef'];
  let sum = 0;
  for(let i=0; i<name.length; i++) sum += name.charCodeAt(i);
  return colors[sum % colors.length];
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'NA';
};

export default function Dashboard() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  
  const [statusFilter, setStatusFilter] = useState('');
  const [creatorFilter, setCreatorFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [activeSettingTab, setActiveSettingTab] = useState('Profile');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  // Form states
  const [showDrawer, setShowDrawer] = useState(false);
  const [formData, setFormData] = useState({
    creatorName: '', niche: '', followerCount: '', brandName: '', dealValue: '', status: 'Pending', notes: ''
  });

  const fetchData = async () => {
    try {
      const creatorsRes = await fetch('/api/creators', { cache: 'no-store' });
      const creatorsData = await creatorsRes.json();
      if (Array.isArray(creatorsData)) setCreators(creatorsData);

      let dealsUrl = '/api/deals?';
      if (statusFilter) dealsUrl += `status=${statusFilter}&`;
      if (creatorFilter) dealsUrl += `creatorId=${creatorFilter}`;
      
      const dealsRes = await fetch(dealsUrl, { cache: 'no-store' });
      const dealsData = await dealsRes.json();
      if (Array.isArray(dealsData)) setDeals(dealsData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, creatorFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Create or Find Creator
      let creatorId = '';
      const existingCreator = creators.find(c => c.name.toLowerCase() === formData.creatorName.toLowerCase());
      
      if (existingCreator) {
        creatorId = existingCreator.id;
      } else {
        const cRes = await fetch('/api/creators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.creatorName,
            niche: formData.niche || 'General',
            followerCount: Number(formData.followerCount) || 0
          })
        });
        const cData = await cRes.json();
        creatorId = cData.id;
      }

      // 2. Create Deal
      await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: formData.brandName,
          dealValue: Number(formData.dealValue),
          status: formData.status,
          notes: formData.notes,
          creatorId
        })
      });

      setFormData({ creatorName: '', niche: '', followerCount: '', brandName: '', dealValue: '', status: 'Pending', notes: '' });
      setShowDrawer(false);
      fetchData();
    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  // Derived Stats
  const totalCreators = creators.length;
  const totalDeals = deals.length;
  const totalDealValue = deals.reduce((sum, deal) => sum + deal.dealValue, 0);
  const paidDealsCount = deals.filter(d => d.status === 'Paid').length;

  const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
  
  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const nicheCounts: Record<string, number> = {};
  creators.forEach(c => {
    nicheCounts[c.niche] = (nicheCounts[c.niche] || 0) + 1;
  });
  const topNiche = Object.keys(nicheCounts).length > 0 
    ? Object.keys(nicheCounts).reduce((a, b) => nicheCounts[a] > nicheCounts[b] ? a : b)
    : 'None';

  const filteredDeals = deals.filter(deal => {
    const searchLower = searchQuery.toLowerCase();
    const creatorName = deal.creator?.name || creators.find(c => c.id === deal.creatorId)?.name || '';
    return deal.brandName.toLowerCase().includes(searchLower) || creatorName.toLowerCase().includes(searchLower);
  });

  // Reset to page 1 on filter
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, creatorFilter]);

  const totalPages = Math.ceil(filteredDeals.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDeals = filteredDeals.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Briefcase size={20} /></div>
          <div className="brand-text">
            <h2>Collab Tracker</h2>
            <p>Creator-Brand Deals</p>
          </div>
        </div>
        
        <nav className="nav-links">
          <a className={`nav-item ${activeTab === 'Dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('Dashboard')}><LayoutDashboard size={18} /> Dashboard</a>
          <a className={`nav-item ${activeTab === 'Creators' ? 'active' : ''}`} onClick={() => setActiveTab('Creators')}><Users size={18} /> Creators</a>
          <a className={`nav-item ${activeTab === 'Deals' ? 'active' : ''}`} onClick={() => setActiveTab('Deals')}><Handshake size={18} /> Deals</a>
          <a className={`nav-item ${activeTab === 'Analytics' ? 'active' : ''}`} onClick={() => setActiveTab('Analytics')}><LineChart size={18} /> Analytics</a>
          <a className={`nav-item ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}><Settings size={18} /> Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="promo-box">
            <h4><UserCheck size={16} color="var(--primary-color)"/> Track. Manage. Grow.</h4>
            <p>Stay on top of every creator and brand collaboration.</p>
          </div>
          <div className="user-profile">
            <div className="user-avatar">TM</div>
            <div className="user-info">
              <h4>Talent Manager</h4>
              <p>talent@manager.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'Dashboard' ? (
          <>
            <header className="page-header">
              <div>
                <h1>Dashboard</h1>
              </div>
              <button className="btn-primary" onClick={() => setShowDrawer(true)}>
                <Plus size={18} /> Add Creator & Deal
              </button>
            </header>

            {/* Stats Grid */}
            <div className="stats-container">
              <div className="stat-card">
                <div className="stat-icon"><Users size={20} /></div>
                <span className="stat-title">Total Creators</span>
                <span className="stat-value">{totalCreators}</span>
                <span className="stat-trend trend-up">+12 this month</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon"><Handshake size={20} /></div>
                <span className="stat-title">Total Deals</span>
                <span className="stat-value">{totalDeals}</span>
                <span className="stat-trend trend-up">+18 this month</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon"><IndianRupee size={20} /></div>
                <span className="stat-title">Total Deal Value</span>
                <span className="stat-value">{formatINR(totalDealValue)}</span>
                <span className="stat-trend trend-up">+22% this month</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon"><CheckCircle2 size={20} /></div>
                <span className="stat-title">Paid Deals</span>
                <span className="stat-value">{paidDealsCount}</span>
                <span className="stat-trend trend-up">+8 this month</span>
              </div>
            </div>

            {/* Filters */}
            <div className="filters-bar">
              <div className="search-box">
                <Search className="search-icon" />
                <input 
                  className="search-input"
                  type="text" 
                  placeholder="Search by creator or brand..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="filter-group">
                <label>Filter by Status</label>
                <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Filter by Creator</label>
                <select className="filter-select" value={creatorFilter} onChange={e => setCreatorFilter(e.target.value)}>
                  <option value="">All Creators</option>
                  {creators.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <button className="btn-clear" onClick={() => { setStatusFilter(''); setCreatorFilter(''); setSearchQuery(''); }}>
                Clear
              </button>
            </div>

            {/* Data Table */}
            <div className="table-card">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Creator</th>
                      <th>Niche</th>
                      <th>Followers</th>
                      <th>Brand</th>
                      <th>Deal Value</th>
                      <th>Status</th>
                      <th>Date Added</th>
                    </tr>
                  </thead>
                  <tbody>
                  {paginatedDeals.length === 0 ? (
                    <tr><td colSpan={7} style={{textAlign: 'center', padding: '2rem', color: '#9ca3af'}}>No deals found</td></tr>
                  ) : (
                    paginatedDeals.map(deal => {
                      const creator = deal.creator || creators.find(c => c.id === deal.creatorId);
                      const name = creator?.name || 'Unknown';
                      return (
                        <tr key={deal.id}>
                          <td>
                            <div className="creator-cell">
                              <div className="avatar" style={{ backgroundColor: getAvatarColor(name) }}>
                                {getInitials(name)}
                              </div>
                              {name}
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{creator?.niche}</td>
                          <td>{creator ? formatFollowers(creator.followerCount) : '-'}</td>
                          <td style={{ fontWeight: 500 }}>{deal.brandName}</td>
                          <td>{formatINR(deal.dealValue)}</td>
                          <td>
                            <span className={`status-badge ${deal.status.toLowerCase()}`}>{deal.status}</span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{deal.createdAt ? formatDate(deal.createdAt) : 'Today'}</td>
                        </tr>
                      );
                    })
                  )}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <span>Showing {filteredDeals.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredDeals.length)} of {filteredDeals.length} results</span>
                <div className="pagination">
                  <button 
                    className="page-btn" 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  <button className="page-btn active">{currentPage}</button>
                  <button 
                    className="page-btn" 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'Creators' ? (
          <>
            <header className="page-header">
              <h1>Creators Directory</h1>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn-outline" style={{display: 'flex', alignItems: 'center'}}><Filter size={16} style={{marginRight: '0.4rem'}} /> Filter</button>
                <button className="btn-primary" onClick={() => setShowDrawer(true)}>+ Add Creator</button>
              </div>
            </header>
            <div className="creators-grid">
              {creators.map(c => (
                <div key={c.id} className="creator-profile-card">
                  <div className="avatar-large" style={{ backgroundColor: getAvatarColor(c.name) }}>
                    {getInitials(c.name)}
                  </div>
                  <h3>{c.name}</h3>
                  <p className="niche">{c.niche}</p>
                  <div className="creator-stats">
                    <div className="creator-stat-item">
                      <span>{formatFollowers(c.followerCount)}</span>
                      <span>Followers</span>
                    </div>
                    <div className="creator-stat-item">
                      <span>{deals.filter(d => d.creatorId === c.id).length}</span>
                      <span>Total Deals</span>
                    </div>
                  </div>
                </div>
              ))}
              {creators.length === 0 && <p style={{color: '#9ca3af'}}>No creators found.</p>}
            </div>
          </>
        ) : activeTab === 'Deals' ? (
          <>
            <header className="page-header">
              <h1>Deals Pipeline</h1>
              <button className="btn-primary" onClick={() => setShowDrawer(true)}>+ New Deal</button>
            </header>
            <div className="kanban-board">
              {['Pending', 'Confirmed', 'Paid'].map(status => (
                <div key={status} className="kanban-col">
                  <div className="kanban-col-header">
                    {status} Deals
                    <span style={{background: '#e5e7eb', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.7rem'}}>
                      {deals.filter(d => d.status === status).length}
                    </span>
                  </div>
                  {deals.filter(d => d.status === status).map(deal => (
                    <div key={deal.id} className="kanban-card" style={{borderLeftColor: status === 'Paid' ? '#10b981' : status === 'Confirmed' ? '#3b82f6' : '#f59e0b', position: 'relative'}}>
                      <h4>{deal.brandName}</h4>
                      <p className="brand">
                        <span style={{background: getAvatarColor(deal.creator?.name || ''), width: '16px', height: '16px', borderRadius: '50%', display: 'inline-block'}}></span>
                        {deal.creator?.name || creators.find(c=>c.id===deal.creatorId)?.name || 'Unknown'}
                      </p>
                      <div className="deal-val" style={{marginBottom: '0.5rem'}}>{formatINR(deal.dealValue)}</div>
                      <select 
                        style={{width: '100%', padding: '0.2rem', fontSize: '0.8rem', borderRadius: '4px', border: '1px solid #e5e7eb'}}
                        value={deal.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          await fetch('/api/deals', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: deal.id, status: newStatus })
                          });
                          fetchData();
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : activeTab === 'Analytics' ? (
          <>
            <header className="page-header">
              <h1>Analytics & Reports</h1>
            </header>
            <div className="stats-container">
              <div className="stat-card" style={{background: '#111827', color: 'white', borderColor: '#111827'}}>
                <span className="stat-title" style={{color: '#9ca3af'}}>Total Revenue generated</span>
                <span className="stat-value" style={{color: 'white'}}>{formatINR(totalDealValue)}</span>
                <span className="stat-trend" style={{color: '#10b981'}}>+22% growth</span>
              </div>
              <div className="stat-card">
                <span className="stat-title">Avg Deal Size</span>
                <span className="stat-value">{deals.length > 0 ? formatINR(Math.round(totalDealValue / deals.length)) : '₹0'}</span>
              </div>
              <div className="stat-card">
                <span className="stat-title">Top Niche</span>
                <span className="stat-value">{topNiche}</span>
              </div>
            </div>
            <div className="analytics-grid">
              <div className="chart-card">
                <h3>Revenue Growth (Last 6 Months)</h3>
                <div className="mock-bar-chart">
                  <div className="mock-bar" style={{height: '40%'}}><span>Mar</span></div>
                  <div className="mock-bar" style={{height: '60%'}}><span>Apr</span></div>
                  <div className="mock-bar" style={{height: '50%'}}><span>May</span></div>
                  <div className="mock-bar" style={{height: '80%'}}><span>Jun</span></div>
                  <div className="mock-bar" style={{height: '70%'}}><span>Jul</span></div>
                  <div className="mock-bar" style={{height: '100%', background: '#8b5cf6'}}><span>Aug</span></div>
                </div>
              </div>
              <div className="chart-card">
                <h3>Deals by Status</h3>
                <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.8rem'}}><span>Paid</span><span>{paidDealsCount}</span></div>
                    <div style={{width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px'}}><div style={{width: `${(paidDealsCount/Math.max(1, totalDeals))*100}%`, height: '100%', background: '#10b981', borderRadius: '4px'}}></div></div>
                  </div>
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.8rem'}}><span>Confirmed</span><span>{deals.filter(d=>d.status==='Confirmed').length}</span></div>
                    <div style={{width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px'}}><div style={{width: `${(deals.filter(d=>d.status==='Confirmed').length/Math.max(1, totalDeals))*100}%`, height: '100%', background: '#3b82f6', borderRadius: '4px'}}></div></div>
                  </div>
                  <div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.8rem'}}><span>Pending</span><span>{deals.filter(d=>d.status==='Pending').length}</span></div>
                    <div style={{width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px'}}><div style={{width: `${(deals.filter(d=>d.status==='Pending').length/Math.max(1, totalDeals))*100}%`, height: '100%', background: '#f59e0b', borderRadius: '4px'}}></div></div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'Settings' ? (
          <>
            <header className="page-header">
              <h1>Account Settings</h1>
            </header>
            <div className="settings-layout">
              <div className="settings-sidebar">
                <div className={`settings-nav-item ${activeSettingTab === 'Profile' ? 'active' : ''}`} onClick={() => setActiveSettingTab('Profile')}><UserCheck size={16} style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'text-bottom'}}/> Profile Details</div>
                <div className={`settings-nav-item ${activeSettingTab === 'Notifications' ? 'active' : ''}`} onClick={() => setActiveSettingTab('Notifications')}><Bell size={16} style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'text-bottom'}}/> Notifications</div>
                <div className={`settings-nav-item ${activeSettingTab === 'Security' ? 'active' : ''}`} onClick={() => setActiveSettingTab('Security')}><Shield size={16} style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'text-bottom'}}/> Security</div>
                <div className={`settings-nav-item ${activeSettingTab === 'Billing' ? 'active' : ''}`} onClick={() => setActiveSettingTab('Billing')}><CreditCard size={16} style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'text-bottom'}}/> Billing</div>
              </div>
              <div className="settings-content">
                {activeSettingTab === 'Profile' && (
                  <>
                    <h3>Personal Information</h3>
                    <div className="settings-form-row">
                      <div className="form-group">
                        <label>First Name</label>
                        <input className="form-input" defaultValue="Talent" />
                      </div>
                      <div className="form-group">
                        <label>Last Name</label>
                        <input className="form-input" defaultValue="Manager" />
                      </div>
                    </div>
                    <div className="settings-form-row">
                      <div className="form-group">
                        <label>Email Address</label>
                        <input className="form-input" defaultValue="talent@manager.com" />
                      </div>
                      <div className="form-group">
                        <label>Phone Number</label>
                        <input className="form-input" defaultValue="+91 98765 43210" />
                      </div>
                    </div>
                    <div style={{marginTop: '2rem'}}>
                      <button className="btn-primary" onClick={() => alert('Profile details saved!')}>Save Changes</button>
                    </div>
                  </>
                )}
                
                {activeSettingTab === 'Notifications' && (
                  <>
                    <h3>Notification Preferences</h3>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                      <label style={{display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer'}}>
                        <input type="checkbox" defaultChecked style={{width: '18px', height: '18px'}} />
                        <span style={{color: 'var(--text-primary)'}}>Email alerts for new Deals</span>
                      </label>
                      <label style={{display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer'}}>
                        <input type="checkbox" defaultChecked style={{width: '18px', height: '18px'}} />
                        <span style={{color: 'var(--text-primary)'}}>Daily summary reports</span>
                      </label>
                      <label style={{display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer'}}>
                        <input type="checkbox" style={{width: '18px', height: '18px'}} />
                        <span style={{color: 'var(--text-primary)'}}>SMS alerts for payments</span>
                      </label>
                    </div>
                    <div style={{marginTop: '2rem'}}>
                      <button className="btn-primary" onClick={() => alert('Preferences updated!')}>Update Preferences</button>
                    </div>
                  </>
                )}
                
                {activeSettingTab === 'Security' && (
                  <>
                    <h3>Security Settings</h3>
                    <div className="form-group" style={{maxWidth: '400px'}}>
                      <label>Current Password</label>
                      <input type="password" className="form-input" placeholder="••••••••" />
                    </div>
                    <div className="form-group" style={{maxWidth: '400px', marginTop: '1rem'}}>
                      <label>New Password</label>
                      <input type="password" className="form-input" placeholder="Enter new password" />
                    </div>
                    <div className="form-group" style={{maxWidth: '400px', marginTop: '1rem'}}>
                      <label>Confirm Password</label>
                      <input type="password" className="form-input" placeholder="Confirm new password" />
                    </div>
                    <div style={{marginTop: '2rem'}}>
                      <button className="btn-primary" onClick={() => alert('Password updated successfully!')}>Change Password</button>
                    </div>
                  </>
                )}
                
                {activeSettingTab === 'Billing' && (
                  <>
                    <h3>Billing & Subscription</h3>
                    <div style={{background: '#f9fafb', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '1.5rem'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <div>
                          <h4 style={{fontSize: '1.1rem', marginBottom: '0.2rem', color: 'var(--text-primary)'}}>Pro Plan</h4>
                          <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>₹1,999 / month</p>
                        </div>
                        <span style={{background: '#dcfce7', color: '#16a34a', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600}}>Active</span>
                      </div>
                    </div>
                    <h4 style={{marginBottom: '0.5rem', color: 'var(--text-primary)'}}>Payment Method</h4>
                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px', maxWidth: '400px'}}>
                      <CreditCard size={24} color="#6b7280" />
                      <div style={{flex: 1}}>
                        <p style={{fontWeight: 500, fontSize: '0.95rem', margin: 0}}>Visa ending in 4242</p>
                        <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0}}>Expires 12/28</p>
                      </div>
                    </div>
                    <div style={{marginTop: '2rem'}}>
                      <button className="btn-outline" onClick={() => alert('Redirecting to payment gateway...')}>Update Payment Method</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        ) : null}
      </main>

      {/* Slide Drawer Form */}
      {showDrawer && (
        <>
          <div className="drawer-overlay" onClick={() => setShowDrawer(false)}></div>
          <aside className="drawer">
            <div className="drawer-header">
              <h2>Add Creator & Deal</h2>
              <button className="close-btn" onClick={() => setShowDrawer(false)}><X size={20} /></button>
            </div>
            
            <form style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }} onSubmit={handleSave}>
              <div className="drawer-content">
                
                <h3 className="section-title">Creator Information</h3>
                <div className="form-group">
                  <label>Creator Name</label>
                  <input required className="form-input" placeholder="Enter creator name" value={formData.creatorName} onChange={e => setFormData({...formData, creatorName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Niche</label>
                  <input required className="form-input" placeholder="e.g. Fashion, Tech" value={formData.niche} onChange={e => setFormData({...formData, niche: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Follower Count</label>
                  <input required type="number" className="form-input" placeholder="e.g. 500000" value={formData.followerCount} onChange={e => setFormData({...formData, followerCount: e.target.value})} />
                </div>

                <h3 className="section-title">Deal Information</h3>
                <div className="form-group">
                  <label>Brand Name</label>
                  <input required className="form-input" placeholder="Enter brand name" value={formData.brandName} onChange={e => setFormData({...formData, brandName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Deal Value (₹)</label>
                  <input required type="number" className="form-input" placeholder="e.g. 50000" value={formData.dealValue} onChange={e => setFormData({...formData, dealValue: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select className="form-input" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Notes (Optional)</label>
                  <textarea className="form-input" placeholder="Add any additional notes..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
                </div>

              </div>
              <div className="drawer-footer">
                <button type="button" className="btn-outline" onClick={() => setShowDrawer(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Deal</button>
              </div>
            </form>
          </aside>
        </>
      )}
    </div>
  );
}
