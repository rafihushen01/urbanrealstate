import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Plus, Settings, Users, Upload, Trash2, Edit, Check, X, Building2, Mail, Phone, Globe, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function SettingsPage() {
  const [companySettings, setCompanySettings] = useState({
    company_name: '',
    email: '',
    phone: '',
    address: '',
    website: ''
  });
  const [signatories, setSignatories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signatoryDialogOpen, setSignatoryDialogOpen] = useState(false);
  const [editingSignatory, setEditingSignatory] = useState(null);
  const [signatoryForm, setSignatoryForm] = useState({
    name: '',
    designation: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [settingsRes, signatoriesRes] = await Promise.all([
        axios.get(`${API_URL}/settings/company`),
        axios.get(`${API_URL}/signatories`)
      ]);
      setCompanySettings(settingsRes.data);
      setSignatories(signatoriesRes.data);
    } catch (error) {
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompanySettings = async () => {
    try {
      await axios.put(`${API_URL}/settings/company`, companySettings);
      toast.success('Company settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  const handleSubmitSignatory = async (e) => {
    e.preventDefault();
    try {
      if (editingSignatory) {
        await axios.put(`${API_URL}/signatories/${editingSignatory.id}`, signatoryForm);
        toast.success('Signatory updated');
      } else {
        await axios.post(`${API_URL}/signatories`, signatoryForm);
        toast.success('Signatory added');
      }
      setSignatoryDialogOpen(false);
      setSignatoryForm({ name: '', designation: '', email: '', phone: '' });
      setEditingSignatory(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to save signatory');
    }
  };

  const handleEditSignatory = (signatory) => {
    setEditingSignatory(signatory);
    setSignatoryForm({
      name: signatory.name,
      designation: signatory.designation,
      email: signatory.email || '',
      phone: signatory.phone || ''
    });
    setSignatoryDialogOpen(true);
  };

  const handleDeleteSignatory = async (id) => {
    if (!window.confirm('Delete this signatory?')) return;
    try {
      await axios.delete(`${API_URL}/signatories/${id}`);
      toast.success('Signatory deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete signatory');
    }
  };

  const handleUploadSignature = async (signatoryId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      await axios.post(`${API_URL}/signatories/${signatoryId}/signature`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Signature uploaded');
      fetchData();
    } catch (error) {
      toast.error('Failed to upload signature');
    }
  };

  const handleToggleActive = async (signatoryId) => {
    try {
      await axios.put(`${API_URL}/signatories/${signatoryId}/activate`);
      toast.success('Status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage company information and signatories</p>
      </div>

      <Tabs defaultValue="company" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="company" data-testid="company-tab">
            <Building2 className="h-4 w-4 mr-2" />
            Company
          </TabsTrigger>
          <TabsTrigger value="signatories" data-testid="signatories-tab">
            <Users className="h-4 w-4 mr-2" />
            Signatories
          </TabsTrigger>
        </TabsList>

        {/* Company Settings Tab */}
        <TabsContent value="company" className="mt-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    Company Name
                  </Label>
                  <Input
                    value={companySettings.company_name}
                    onChange={(e) => setCompanySettings({ ...companySettings, company_name: e.target.value })}
                    data-testid="company-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-400" />
                    Email
                  </Label>
                  <Input
                    type="email"
                    value={companySettings.email}
                    onChange={(e) => setCompanySettings({ ...companySettings, email: e.target.value })}
                    data-testid="company-email-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    Phone
                  </Label>
                  <Input
                    value={companySettings.phone}
                    onChange={(e) => setCompanySettings({ ...companySettings, phone: e.target.value })}
                    data-testid="company-phone-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-slate-400" />
                    Website
                  </Label>
                  <Input
                    value={companySettings.website}
                    onChange={(e) => setCompanySettings({ ...companySettings, website: e.target.value })}
                    data-testid="company-website-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  Address
                </Label>
                <Input
                  value={companySettings.address}
                  onChange={(e) => setCompanySettings({ ...companySettings, address: e.target.value })}
                  data-testid="company-address-input"
                />
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveCompanySettings} className="btn-primary" data-testid="save-company-btn">
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Signatories Tab */}
        <TabsContent value="signatories" className="mt-6">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Authorized Signatories
              </CardTitle>
              <Dialog open={signatoryDialogOpen} onOpenChange={(open) => {
                setSignatoryDialogOpen(open);
                if (!open) {
                  setEditingSignatory(null);
                  setSignatoryForm({ name: '', designation: '', email: '', phone: '' });
                }
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="btn-primary" data-testid="add-signatory-btn">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Signatory
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingSignatory ? 'Edit Signatory' : 'Add Signatory'}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmitSignatory} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Name *</Label>
                      <Input
                        value={signatoryForm.name}
                        onChange={(e) => setSignatoryForm({ ...signatoryForm, name: e.target.value })}
                        required
                        data-testid="signatory-name-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Designation *</Label>
                      <Input
                        value={signatoryForm.designation}
                        onChange={(e) => setSignatoryForm({ ...signatoryForm, designation: e.target.value })}
                        placeholder="e.g., CEO, Managing Director"
                        required
                        data-testid="signatory-designation-input"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={signatoryForm.email}
                          onChange={(e) => setSignatoryForm({ ...signatoryForm, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input
                          value={signatoryForm.phone}
                          onChange={(e) => setSignatoryForm({ ...signatoryForm, phone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                      <Button type="button" variant="outline" onClick={() => setSignatoryDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="btn-primary" data-testid="submit-signatory-btn">
                        {editingSignatory ? 'Update' : 'Add'} Signatory
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {signatories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {signatories.map((signatory) => (
                    <div
                      key={signatory.id}
                      className={`p-4 rounded-lg border ${signatory.is_active ? 'border-primary/30 bg-primary/5' : 'border-slate-200 bg-slate-50'}`}
                      data-testid={`signatory-card-${signatory.id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-slate-900">{signatory.name}</h4>
                          <p className="text-sm text-slate-500">{signatory.designation}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleToggleActive(signatory.id)}
                            title={signatory.is_active ? 'Deactivate' : 'Activate'}
                          >
                            {signatory.is_active ? (
                              <Check className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <X className="h-4 w-4 text-slate-400" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEditSignatory(signatory)}
                          >
                            <Edit className="h-4 w-4 text-slate-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteSignatory(signatory.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Signature Preview */}
                      <div className="mb-3 p-3 bg-white rounded border border-slate-200 min-h-[80px] flex items-center justify-center">
                        {signatory.signature_image ? (
                          <img
                            src={signatory.signature_image}
                            alt="Signature"
                            className="max-h-16 object-contain"
                          />
                        ) : (
                          <span className="text-sm text-slate-400">No signature uploaded</span>
                        )}
                      </div>

                      {/* Upload Signature */}
                      <label className="flex items-center justify-center gap-2 p-2 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
                        <Upload className="h-4 w-4 text-slate-500" />
                        <span className="text-sm text-slate-600">Upload Signature (PNG)</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files[0]) {
                              handleUploadSignature(signatory.id, e.target.files[0]);
                            }
                          }}
                        />
                      </label>

                      {signatory.is_active && (
                        <div className="mt-3 text-center">
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                            Active Signatory
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No signatories added yet.</p>
                  <p className="text-sm">Add CEO, MD or other authorized signatories.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
