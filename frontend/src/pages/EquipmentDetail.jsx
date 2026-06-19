import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Plus, Calendar, User, Zap, AlertTriangle, CheckCircle, Activity, Shield } from 'lucide-react';
import Topbar from '../components/Topbar';
import StatusBadge from '../components/StatusBadge';
import { equipmentAPI, maintenanceAPI } from '../services/api';
import { formatDate, getProgressPercent, STATUS_MAP } from '../utils/statusUtils';
import { useAuth } from '../context/AuthContext';

const PRIORITY_CONFIG = {
  Critical: { color:'#d93025', bg:'rgba(217,48,37,0.1)' },
  High:     { color:'#c77700', bg:'rgba(199,119,0,0.1)' },
  Medium:   { color:'#007b8a', bg:'rgba(0,123,138,0.1)' },
  Low:      { color:'#17833b', bg:'rgba(23,131,59,0.1)' },
};
const STATUS_CONFIG = {
  Completed:    { color:'#17833b', bg:'rgba(23,131,59,0.1)' },
  Scheduled:    { color:'#2563eb', bg:'rgba(37,99,235,0.1)' },
  Pending:      { color:'#c77700', bg:'rgba(199,119,0,0.1)' },
  'In Progress':{ color:'#7c3aed', bg:'rgba(124,58,222,0.1)' },
  Cancelled:    { color:'#64748b', bg:'rgba(100,116,139,0.1)' },
};
const TYPE_DOT_COLORS = {
  Preventive:'#2563eb', Corrective:'#d93025', Inspection:'#007b8a',
  Calibration:'#7c3aed', Overhaul:'#c77700', Emergency:'#d93025', Other:'#64748b',
};
const HEALTH_CONFIG = {
  Excellent:{ color:'#17833b', bg:'rgba(23,131,59,0.1)' },
  Good:     { color:'#5f8f00', bg:'rgba(95,143,0,0.1)' },
  Warning:  { color:'#c77700', bg:'rgba(199,119,0,0.1)' },
  Critical: { color:'#d93025', bg:'rgba(217,48,37,0.1)' },
};

const Field = ({ label, value, mono }) => (
  <div style={{ marginBottom:12 }}>
    <div style={{ fontSize:11, fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3 }}>{label}</div>
    <div style={{ fontSize:13.5, color:value ? 'var(--text-primary)' : 'var(--text-muted)', fontFamily:mono ? 'Space Grotesk, monospace' : undefined }}>
      {value || '—'}
    </div>
  </div>
);

const HealthBadge = ({ health }) => {
  if (!health) return null;
  const cfg = HEALTH_CONFIG[health.level] || HEALTH_CONFIG.Warning;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 18px',
      background:cfg.bg, border:`1px solid ${cfg.color}44`, borderRadius:8 }}>
      <div style={{ width:64, height:64, borderRadius:'50%', border:`4px solid ${cfg.color}`,
        display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column',
        background:'white', flexShrink:0 }}>
        <span style={{ fontSize:18, fontWeight:800, color:cfg.color, lineHeight:1 }}>{health.score}</span>
        <span style={{ fontSize:9, color:cfg.color, fontWeight:700 }}>%</span>
      </div>
      <div>
        <div style={{ fontSize:16, fontWeight:700, color:cfg.color }}>{health.level}</div>
        <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>Health Score</div>
        <div style={{ fontSize:11.5, color:'var(--text-muted)', marginTop:1 }}>
          {health.overdueCount > 0 ? `⚠ ${health.overdueCount} overdue` : '✓ No overdue'} · {health.totalRecords} total records
        </div>
      </div>
    </div>
  );
};

const EMPTY_FORM = {
  maintenance_type:'Preventive', priority:'Medium', description:'',
  engineer_name:'', scheduled_date:'', completion_date:'',
  next_maintenance_date:'', status:'Scheduled', remarks:''
};

export default function EquipmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [eq, setEq] = useState(null);
  const [maintData, setMaintData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRec, setEditRec] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    try {
      const [eqRes, maintRes] = await Promise.all([
        equipmentAPI.getById(id),
        equipmentAPI.getEquipmentMaintenance(id).catch(() => ({ data:{ data:{ records:[], health:null } } })),
      ]);
      setEq(eqRes.data.data);
      setMaintData(maintRes.data.data);
    } catch { toast.error('Failed to load equipment'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [id]);

  const openCreate = () => { setForm(EMPTY_FORM); setEditRec(null); setShowModal(true); };
  const openEdit = (rec) => {
    setForm({
      maintenance_type: rec.maintenance_type || 'Preventive',
      priority: rec.priority || 'Medium',
      description: rec.description || '',
      engineer_name: rec.engineer_name || rec.performed_by || '',
      scheduled_date: rec.scheduled_date?.split('T')[0] || '',
      completion_date: rec.completion_date?.split('T')[0] || '',
      next_maintenance_date: rec.next_maintenance_date?.split('T')[0] || '',
      status: rec.status || 'Scheduled',
      remarks: rec.remarks || '',
    });
    setEditRec(rec);
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editRec) {
        await maintenanceAPI.update(editRec.id, { ...form, equipment_id: id });
        toast.success('Record updated');
      } else {
        await equipmentAPI.addMaintenance(id, { ...form, equipment_id: id });
        toast.success('Maintenance record added');
      }
      setShowModal(false);
      loadData();
    } catch (err) { toast.error(err.message); }
  };

  if (loading) return (
    <>
      <Topbar title="Equipment Detail" onRefresh={() => {}} />
      <div className="page-content"><div className="page-loader"><div className="loading-spinner" /></div></div>
    </>
  );
  if (!eq) return (
    <>
      <Topbar title="Not Found" onRefresh={() => {}} />
      <div className="page-content"><p className="text-muted">Equipment not found.</p></div>
    </>
  );

  const progress = getProgressPercent(eq.equipment_status_code);
  const statusSteps = Object.entries(STATUS_MAP);
  const records = maintData?.records || eq.maintenance_history || [];
  const health = maintData?.health;

  return (
    <>
      <Topbar title={`Equipment: ${eq.position_id}`} subtitle={eq.equip_status} onRefresh={loadData} />
      <div className="page-content">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/equipment')}>
            <ArrowLeft size={14} /> Back to List
          </button>
          <div className="flex gap-2">
            {isAdmin && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={openCreate}>
                  <Plus size={14} /> Add Maintenance
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/equipment/${id}/edit`)}>
                  <Pencil size={14} /> Edit
                </button>
              </>
            )}
          </div>
        </div>

        {/* Status Progress */}
        <div className="card mb-6">
          <div className="card-header">
            <span className="card-title">Equipment Status Pipeline</span>
            <span style={{ fontSize:12, color:'var(--accent-primary)', fontWeight:600 }}>{progress}% Complete</span>
          </div>
          <div className="progress-track" style={{ height:8, marginBottom:20 }}>
            <div className="progress-fill" style={{ width:`${progress}%`, background:'linear-gradient(90deg, var(--accent-primary), var(--accent-teal))' }} />
          </div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {statusSteps.map(([code, info]) => {
              const done = parseInt(code) <= eq.equipment_status_code;
              const current = parseInt(code) === eq.equipment_status_code;
              return (
                <div key={code} style={{ flex:'1', minWidth:80, padding:'6px 10px', borderRadius:6, textAlign:'center',
                  background:done ? (current ? info.bg : 'rgba(255,255,255,0.04)') : 'transparent',
                  border:`1px solid ${current ? info.color : done ? info.color + '44' : 'var(--border-subtle)'}` }}>
                  <div style={{ fontSize:9, fontWeight:700, color:done ? info.text : 'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.4px' }}>Step {code}</div>
                  <div style={{ fontSize:10, color:done ? info.text : 'var(--text-muted)', marginTop:2 }}>{info.name.split(' ').slice(0,2).join(' ')}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info + Health row */}
        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:24 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">📋 Equipment Information</span></div>
              <div className="grid-2">
                <Field label="Position ID" value={eq.position_id} mono />
                <Field label="Storage Number" value={eq.storage_number} mono />
                <Field label="EPC PO Number" value={eq.epc_po_number} />
                <Field label="Sub PO Number" value={eq.sub_po_number} />
                <Field label="Vendor" value={eq.sub_po_vendor} />
                <Field label="Package Name" value={eq.epc_package_name} />
                <Field label="Equipment Type" value={eq.equipment_type} />
                <Field label="Location" value={eq.location} />
              </div>
            </div>
            <div className="card">
              <div className="card-header"><span className="card-title">📄 Documentation Status</span></div>
              <div>
                {[
                  { label:'NPCIL Spec Number', val:eq.npcil_spec_number },
                  { label:'Spec Status', val:eq.npcil_spec_status, color:eq.npcil_spec_status?.includes('Not') ? 'var(--danger)' : 'var(--success)' },
                  { label:'Drawing Number', val:eq.drawing_number },
                  { label:'Drawing Status', val:eq.drawing_status, color:eq.drawing_status?.includes('Not') ? 'var(--danger)' : 'var(--success)' },
                  { label:'Data Sheet Number', val:eq.data_sheet_number },
                  { label:'Data Sheet Status', val:eq.data_sheet_status, color:eq.data_sheet_status?.includes('Not') ? 'var(--danger)' : 'var(--success)' },
                  { label:'As-Built Drawing', val:eq.as_built_drawing_number },
                ].map(({ label, val, color }) => (
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border-subtle)' }}>
                    <span style={{ fontSize:12.5, color:'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontSize:12.5, fontWeight:500, color:color||'var(--text-primary)' }}>{val||'—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Health Score Panel */}
          <div className="card" style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card-header"><span className="card-title">⚡ Health Score</span></div>
            {health ? <HealthBadge health={health} /> : (
              <div style={{ textAlign:'center', color:'var(--text-muted)', fontSize:13, padding:'16px 0' }}>No maintenance data yet</div>
            )}
            <div className="divider" />
            <div>
              <div style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 }}>Status Summary</div>
              {[
                { label:'Current Status', val:<StatusBadge code={eq.equipment_status_code} name={eq.equip_status} /> },
                { label:'Last Inspection', val:formatDate(eq.last_inspection_date) || '—' },
                { label:'Next Inspection', val:formatDate(eq.next_inspection_date) || '—' },
                { label:'Total Maint. Records', val:records.length },
                { label:'Completed', val:records.filter(r => r.status === 'Completed').length },
              ].map(({ label, val }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize:12, color:'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize:12, fontWeight:600, color:'var(--text-primary)' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Maintenance Timeline */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔧 Maintenance Timeline</span>
            {isAdmin && (
              <button className="btn btn-secondary btn-sm" onClick={openCreate}>
                <Plus size={13} /> Add Record
              </button>
            )}
          </div>
          {!records.length ? (
            <p className="text-muted text-sm" style={{ textAlign:'center', padding:'24px 0' }}>No maintenance records yet</p>
          ) : (
            <ul className="timeline" style={{ paddingTop:8 }}>
              {records.map((m, i) => {
                const dotColor = TYPE_DOT_COLORS[m.maintenance_type] || '#64748b';
                const statusCfg = STATUS_CONFIG[m.status] || STATUS_CONFIG.Pending;
                const prioCfg = PRIORITY_CONFIG[m.priority] || PRIORITY_CONFIG.Medium;
                const overdue = !['Completed','Cancelled'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) < new Date();
                return (
                  <li key={m.id || i} className="timeline-item">
                    <div className="timeline-dot" style={{ background:dotColor + '22', border:`2px solid ${dotColor}`, color:dotColor }}>
                      <div style={{ width:7, height:7, borderRadius:'50%', background:dotColor }} />
                    </div>
                    <div style={{ flex:1, background:'var(--bg-surface)', borderRadius:6,
                      border:`1px solid var(--border-default)`, padding:'12px 14px',
                      borderLeft:`3px solid ${dotColor}` }}>
                      {/* Header row */}
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6, flexWrap:'wrap', gap:6 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <span style={{ fontWeight:700, fontSize:13.5, color:dotColor }}>{m.maintenance_type}</span>
                          {m.priority && (
                            <span style={{ padding:'1px 7px', borderRadius:999, fontSize:10.5, fontWeight:700,
                              color:prioCfg.color, background:prioCfg.bg, border:`1px solid ${prioCfg.color}33` }}>
                              {m.priority}
                            </span>
                          )}
                          {overdue && (
                            <span style={{ padding:'1px 7px', borderRadius:999, fontSize:10.5, fontWeight:700,
                              color:'var(--danger)', background:'rgba(217,48,37,0.1)', border:'1px solid rgba(217,48,37,0.3)' }}>
                              OVERDUE
                            </span>
                          )}
                        </div>
                        <span style={{ padding:'2px 9px', borderRadius:999, fontSize:11, fontWeight:700,
                          color:statusCfg.color, background:statusCfg.bg, border:`1px solid ${statusCfg.color}33` }}>
                          {m.status}
                        </span>
                      </div>
                      {/* Description */}
                      {m.description && (
                        <div style={{ fontSize:12.5, color:'var(--text-secondary)', marginBottom:8, lineHeight:1.5 }}>{m.description}</div>
                      )}
                      {/* Meta row */}
                      <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
                        {(m.engineer_name || m.performed_by) && (
                          <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color:'var(--text-muted)' }}>
                            <User size={10} /> {m.engineer_name || m.performed_by}
                          </span>
                        )}
                        {m.scheduled_date && (
                          <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color:'var(--text-muted)' }}>
                            <Calendar size={10} /> Scheduled: {formatDate(m.scheduled_date)}
                          </span>
                        )}
                        {m.completion_date && (
                          <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color:'var(--success)' }}>
                            <CheckCircle size={10} /> Completed: {formatDate(m.completion_date)}
                          </span>
                        )}
                        {m.next_maintenance_date && (
                          <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:11.5, color:'var(--accent-primary)' }}>
                            <Calendar size={10} /> Next: {formatDate(m.next_maintenance_date)}
                          </span>
                        )}
                      </div>
                      {m.remarks && (
                        <div style={{ marginTop:8, fontSize:12, color:'var(--text-muted)', fontStyle:'italic',
                          padding:'6px 10px', background:'var(--bg-card)', borderRadius:4,
                          border:'1px solid var(--border-subtle)' }}>
                          💬 {m.remarks}
                        </div>
                      )}
                      {/* Edit button */}
                      {isAdmin && (
                        <div style={{ marginTop:8, display:'flex', justifyContent:'flex-end' }}>
                          <button className="btn btn-secondary btn-sm" style={{ fontSize:11, padding:'3px 10px' }}
                            onClick={() => openEdit(m)}>Edit</button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth:680 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editRec ? '✏️ Edit Maintenance Record' : '➕ Add Maintenance Record'}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Maintenance Type *</label>
                  <select className="form-control" value={form.maintenance_type}
                    onChange={e => setForm(f => ({ ...f, maintenance_type:e.target.value }))}>
                    {['Preventive','Corrective','Inspection','Calibration','Overhaul','Emergency','Other'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-control" value={form.priority}
                    onChange={e => setForm(f => ({ ...f, priority:e.target.value }))}>
                    {['Critical','High','Medium','Low'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={form.status}
                    onChange={e => setForm(f => ({ ...f, status:e.target.value }))}>
                    {['Scheduled','Pending','In Progress','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Engineer Name</label>
                  <input className="form-control" value={form.engineer_name}
                    onChange={e => setForm(f => ({ ...f, engineer_name:e.target.value }))} placeholder="Assigned engineer" />
                </div>
                <div className="form-group">
                  <label className="form-label">Scheduled Date</label>
                  <input type="date" className="form-control" value={form.scheduled_date}
                    onChange={e => setForm(f => ({ ...f, scheduled_date:e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Completion Date</label>
                  <input type="date" className="form-control" value={form.completion_date}
                    onChange={e => setForm(f => ({ ...f, completion_date:e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Next Maintenance Date</label>
                  <input type="date" className="form-control" value={form.next_maintenance_date}
                    onChange={e => setForm(f => ({ ...f, next_maintenance_date:e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description:e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Remarks</label>
                <textarea className="form-control" rows={2} value={form.remarks}
                  onChange={e => setForm(f => ({ ...f, remarks:e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>{editRec ? 'Update' : 'Save Record'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
