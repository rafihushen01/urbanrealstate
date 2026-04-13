import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Users, LogOut, Building2, CreditCard, Upload } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { toast } from 'sonner';
import whiteLogo from '../assets/urbanwhitelogo.png';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function ClientDashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingPhoto, setUpdatingPhoto] = useState(false);

  const token = useMemo(() => localStorage.getItem('client_token'), []);

  const fetchData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [profileRes, projectsRes] = await Promise.all([
        axios.get(`${API_URL}/clients/me`, { headers }),
        axios.get(`${API_URL}/clients/me/projects`, { headers })
      ]);
      setProfile(profileRes.data);
      setProjects(projectsRes.data);
    } catch (error) {
      toast.error('Failed to load client data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate('/client/login');
      return;
    }
    fetchData();
  }, [fetchData, token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_profile');
    navigate('/');
  };

  const handleProfilePhotoUpdate = async (file) => {
    if (!file || !token) return;
    setUpdatingPhoto(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await axios.post(`${API_URL}/clients/me/photo`, form, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setProfile(response.data);
      toast.success('Profile photo updated');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update profile photo');
    } finally {
      setUpdatingPhoto(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-slate-900 rounded-xl px-5 py-4 flex items-center justify-between">
          <img src={whiteLogo} alt="Urban Sight" className="h-10 w-auto" />
          <Button variant="outline" className="border-slate-500 text-slate-100 hover:bg-slate-800" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Client Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {profile.name}</p>
          </div>
          <div className="text-sm text-slate-500">Manage your profile and project updates</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-4 pb-2 border-b border-slate-100">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt="Profile"
                    className="h-20 w-20 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500 text-xl font-semibold">
                    {(profile.name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-white text-sm cursor-pointer hover:bg-primary/90">
                  <Upload className="h-4 w-4" />
                  {updatingPhoto ? 'Uploading...' : 'Change Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) handleProfilePhotoUpdate(e.target.files[0]);
                    }}
                  />
                </label>
              </div>
              <p className="text-slate-700"><span className="text-slate-500">Name:</span> {profile.name}</p>
              <p className="text-slate-700"><span className="text-slate-500">Phone:</span> {profile.phone}</p>
              <p className="text-slate-700"><span className="text-slate-500">Email:</span> {profile.email}</p>
              {profile.nid_number && (
                <p className="text-slate-700"><span className="text-slate-500">NID:</span> {profile.nid_number}</p>
              )}
              {profile.address && (
                <p className="text-slate-700"><span className="text-slate-500">Address:</span> {profile.address}</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Projects & Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projects.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-2 px-3 text-sm text-slate-500">Project</th>
                        <th className="text-left py-2 px-3 text-sm text-slate-500">Status</th>
                        <th className="text-right py-2 px-3 text-sm text-slate-500">Total Payment</th>
                        <th className="text-right py-2 px-3 text-sm text-slate-500">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((project) => (
                        <tr key={project.id} className="border-b border-slate-100">
                          <td className="py-2 px-3 text-slate-700">{project.name}</td>
                          <td className="py-2 px-3 text-slate-600">{project.status}</td>
                          <td className="py-2 px-3 text-right font-medium text-emerald-600">
                            {formatCurrency(project.total_payment)}
                          </td>
                          <td className="py-2 px-3 text-right text-slate-500">
                            {project.created_at ? formatDate(project.created_at) : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-10 text-center text-slate-400">
                  <CreditCard className="h-10 w-10 mx-auto mb-3" />
                  No projects assigned yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
