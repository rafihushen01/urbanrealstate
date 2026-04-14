import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  ArrowLeft, Building2, User, Phone, MapPin, Calendar,
  Plus, Trash2, Download, DollarSign, TrendingUp, TrendingDown,
  FileText, CreditCard, Banknote, Edit, Smartphone, Upload, Eye, File, Image as ImageIcon, FileSpreadsheet, FileVideo
} from 'lucide-react';
import { formatCurrency, formatDate, getStatusColor } from '../lib/utils';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [costs, setCosts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [costDialogOpen, setCostDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingReceiptId, setDownloadingReceiptId] = useState(null);
  const [projectFiles, setProjectFiles] = useState([]);
  const [uploadingProjectFile, setUploadingProjectFile] = useState(false);
  const [replacingFileId, setReplacingFileId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    address: '',
    client_name: '',
    client_mobile: '',
    client_address: '',
    status: 'active'
  });

  const [costForm, setCostForm] = useState({
    cost_name: '',
    description: '',
    amount: '',
    payment_mode: 'cash',
    remark: ''
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'cash',
    remark: ''
  });

  const fetchProjectData = useCallback(async () => {
    try {
      const [projectRes, costsRes, paymentsRes, filesRes] = await Promise.all([
        axios.get(`${API_URL}/projects/${id}`),
        axios.get(`${API_URL}/costs/${id}`),
        axios.get(`${API_URL}/payments/${id}`),
        axios.get(`${API_URL}/projects/${id}/files`)
      ]);
      setProject(projectRes.data);
      setCosts(costsRes.data);
      setPayments(paymentsRes.data);
      setProjectFiles(filesRes.data);
      
      // Set edit form data
      setEditForm({
        name: projectRes.data.name,
        description: projectRes.data.description || '',
        address: projectRes.data.address || '',
        client_name: projectRes.data.client_name,
        client_mobile: projectRes.data.client_mobile || '',
        client_address: projectRes.data.client_address || '',
        status: projectRes.data.status || 'active'
      });
    } catch (error) {
      toast.error('Failed to fetch project data');
      navigate('/dashboard/projects');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/projects/${id}`, editForm);
      toast.success('Project updated successfully');
      setEditDialogOpen(false);
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to update project');
    }
  };

  const handleAddCost = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/costs`, {
        project_id: id,
        ...costForm,
        amount: parseFloat(costForm.amount)
      });
      toast.success('Cost entry added');
      setCostDialogOpen(false);
      setCostForm({ cost_name: '', description: '', amount: '', payment_mode: 'cash', remark: '' });
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to add cost entry');
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/payments`, {
        project_id: id,
        ...paymentForm,
        amount: parseFloat(paymentForm.amount)
      });
      toast.success('Payment entry added');
      setPaymentDialogOpen(false);
      setPaymentForm({ amount: '', payment_date: new Date().toISOString().split('T')[0], payment_method: 'cash', remark: '' });
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to add payment entry');
    }
  };

  const handleDeleteCost = async (costId) => {
    if (!window.confirm('Delete this cost entry?')) return;
    try {
      await axios.delete(`${API_URL}/costs/${costId}`);
      toast.success('Cost entry deleted');
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to delete cost entry');
    }
  };

  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm('Delete this payment entry?')) return;
    try {
      await axios.delete(`${API_URL}/payments/${paymentId}`);
      toast.success('Payment entry deleted');
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to delete payment entry');
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const response = await axios.get(`${API_URL}/projects/${id}/report/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `project_report_${project.name}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded');
    } catch (error) {
      toast.error('Failed to download report');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadReceipt = async (paymentId) => {
    setDownloadingReceiptId(paymentId);
    try {
      const response = await axios.get(`${API_URL}/payments/${paymentId}/receipt/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payment_receipt_${paymentId.slice(0, 8)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Receipt downloaded');
    } catch (error) {
      toast.error('Failed to download receipt');
    } finally {
      setDownloadingReceiptId(null);
    }
  };

  const getProjectFileIcon = (type) => {
    if (!type) return <File className="h-4 w-4 text-slate-500" />;
    if (type.startsWith('image/')) return <ImageIcon className="h-4 w-4 text-emerald-600" />;
    if (type.startsWith('video/')) return <FileVideo className="h-4 w-4 text-purple-600" />;
    if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) {
      return <FileSpreadsheet className="h-4 w-4 text-green-600" />;
    }
    if (type.includes('pdf')) return <FileText className="h-4 w-4 text-red-600" />;
    return <File className="h-4 w-4 text-slate-500" />;
  };

  const viewProjectFile = async (file) => {
    try {
      const response = await axios.get(`${API_URL}/projects/${id}/files/${file.id}/view`, {
        responseType: 'blob'
      });
      const contentType = response.headers?.['content-type'] || file.file_type || 'application/octet-stream';
      const blob = new Blob([response.data], { type: contentType });
      const objectUrl = window.URL.createObjectURL(blob);
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(objectUrl), 60000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to view file');
    }
  };

  const downloadProjectFile = async (file) => {
    try {
      const response = await axios.get(`${API_URL}/projects/${id}/files/${file.id}/view`, {
        responseType: 'blob'
      });
      const contentType = response.headers?.['content-type'] || file.file_type || 'application/octet-stream';
      const blob = new Blob([response.data], { type: contentType });
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = file.file_name || `project-file-${file.id}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
      toast.success('File downloaded');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to download file');
    }
  };

  const uploadProjectFile = async (file) => {
    if (!file) return;
    setUploadingProjectFile(true);
    try {
      const form = new FormData();
      form.append('file', file);
      await axios.post(`${API_URL}/projects/${id}/files`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('File uploaded');
      fetchProjectData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload file');
    } finally {
      setUploadingProjectFile(false);
    }
  };

  const replaceProjectFile = async (fileId, file) => {
    if (!file) return;
    setReplacingFileId(fileId);
    try {
      const form = new FormData();
      form.append('file', file);
      await axios.put(`${API_URL}/projects/${id}/files/${fileId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('File replaced');
      fetchProjectData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to replace file');
    } finally {
      setReplacingFileId(null);
    }
  };

  const deleteProjectFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      await axios.delete(`${API_URL}/projects/${id}/files/${fileId}`);
      toast.success('File deleted');
      fetchProjectData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete file');
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'mobile_banking':
        return <Smartphone className="h-3 w-3 text-purple-600" />;
      case 'bank':
        return <CreditCard className="h-3 w-3 text-blue-600" />;
      default:
        return <Banknote className="h-3 w-3 text-emerald-600" />;
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'mobile_banking':
        return 'Mobile Banking';
      case 'bank':
        return 'Bank';
      default:
        return 'Cash';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="space-y-6" data-testid="project-detail-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard/projects')}
            data-testid="back-btn"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{project.name}</h1>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
              {project.status}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="edit-project-btn">
                <Edit className="h-4 w-4 mr-2" />
                Edit Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Project</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpdateProject} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Project Name *</Label>
                  <Input
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                    data-testid="edit-project-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Project Address</Label>
                  <Input
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="on-hold">On Hold</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-slate-700 mb-3">Client Information</h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Client Name *</Label>
                      <Input
                        value={editForm.client_name}
                        onChange={(e) => setEditForm({ ...editForm, client_name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Mobile</Label>
                      <Input
                        value={editForm.client_mobile}
                        onChange={(e) => setEditForm({ ...editForm, client_mobile: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Address</Label>
                      <Input
                        value={editForm.client_address}
                        onChange={(e) => setEditForm({ ...editForm, client_address: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="btn-primary" data-testid="save-project-btn">
                    Save Changes
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Button 
            onClick={handleDownloadPdf} 
            disabled={downloadingPdf}
            className="btn-primary"
            data-testid="download-pdf-btn"
          >
            <Download className="h-4 w-4 mr-2" />
            {downloadingPdf ? 'Generating...' : 'Download Report'}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Payment</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">
                  {formatCurrency(project.total_payment)}
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Cost</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">
                  {formatCurrency(project.total_cost)}
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <TrendingDown className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Net Profit</p>
                <p className={`text-2xl font-bold mt-1 ${project.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatCurrency(project.profit)}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${project.profit >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                <DollarSign className={`h-6 w-6 ${project.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Info & Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Info */}
        <div className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Project Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.description && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Description</p>
                  <p className="text-slate-700">{project.description}</p>
                </div>
              )}
              {project.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-slate-500">Address</p>
                    <p className="text-slate-700">{project.address}</p>
                  </div>
                </div>
              )}
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-slate-700 mb-3">Client Information</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-700">{project.client_name}</span>
                  </div>
                  {project.client_mobile && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-700">{project.client_mobile}</span>
                    </div>
                  )}
                  {project.client_address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-700">{project.client_address}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="h-4 w-4" />
                Created: {formatDate(project.created_at)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200" data-testid="project-files-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Project Files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-white text-sm cursor-pointer hover:bg-primary/90">
                <Upload className="h-4 w-4" />
                {uploadingProjectFile ? 'Uploading...' : 'Upload File'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) uploadProjectFile(e.target.files[0]);
                  }}
                />
              </label>

              {projectFiles.length > 0 ? (
                <div className="space-y-2">
                  {projectFiles.map((file) => (
                    <div key={file.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="mt-0.5">{getProjectFileIcon(file.file_type)}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{file.file_name}</p>
                            <p className="text-xs text-slate-500">
                              {(file.file_size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => viewProjectFile(file)}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 text-slate-600 hover:bg-white"
                            title="View file"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadProjectFile(file)}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 text-slate-600 hover:bg-white"
                            title={file.file_type?.includes('pdf') ? 'Download PDF' : 'Download file'}
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <label className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 text-slate-600 hover:bg-white cursor-pointer" title="Replace file">
                            <Upload className="h-4 w-4" />
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) replaceProjectFile(file.id, e.target.files[0]);
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => deleteProjectFile(file.id)}
                            title="Delete file"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      {replacingFileId === file.id && (
                        <p className="text-xs text-primary mt-2">Replacing file...</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-lg p-4">
                  No files uploaded yet. Upload images, videos, PDF, Excel, or any project document.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Cost & Payment */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="costs" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="costs" data-testid="costs-tab">
                Cost Entries ({costs.length})
              </TabsTrigger>
              <TabsTrigger value="payments" data-testid="payments-tab">
                Payments ({payments.length})
              </TabsTrigger>
            </TabsList>

            {/* Costs Tab */}
            <TabsContent value="costs" className="mt-4">
              <Card className="border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg font-semibold">Cost Entries</CardTitle>
                  <Dialog open={costDialogOpen} onOpenChange={setCostDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="btn-primary" data-testid="add-cost-btn">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Cost
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Cost Entry</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddCost} className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label>Cost Name *</Label>
                          <Input
                            value={costForm.cost_name}
                            onChange={(e) => setCostForm({ ...costForm, cost_name: e.target.value })}
                            required
                            data-testid="cost-name-input"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea
                            value={costForm.description}
                            onChange={(e) => setCostForm({ ...costForm, description: e.target.value })}
                            rows={2}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Amount (BDT) *</Label>
                            <Input
                              type="number"
                              value={costForm.amount}
                              onChange={(e) => setCostForm({ ...costForm, amount: e.target.value })}
                              required
                              min="0"
                              step="0.01"
                              data-testid="cost-amount-input"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Payment Mode *</Label>
                            <Select
                              value={costForm.payment_mode}
                              onValueChange={(value) => setCostForm({ ...costForm, payment_mode: value })}
                            >
                              <SelectTrigger data-testid="payment-mode-select">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cash">Cash</SelectItem>
                                <SelectItem value="bank">Bank</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Remark</Label>
                          <Input
                            value={costForm.remark}
                            onChange={(e) => setCostForm({ ...costForm, remark: e.target.value })}
                          />
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                          <Button type="button" variant="outline" onClick={() => setCostDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" className="btn-primary" data-testid="submit-cost-btn">
                            Add Entry
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {costs.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="table-header text-left py-2 px-3">Name</th>
                            <th className="table-header text-left py-2 px-3">Mode</th>
                            <th className="table-header text-right py-2 px-3">Amount</th>
                            <th className="table-header text-left py-2 px-3">Remark</th>
                            <th className="table-header text-center py-2 px-3">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {costs.map((cost) => (
                            <tr key={cost.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                              <td className="py-2 px-3">
                                <p className="font-medium text-slate-900">{cost.cost_name}</p>
                                {cost.description && (
                                  <p className="text-xs text-slate-500 mt-0.5">{cost.description}</p>
                                )}
                              </td>
                              <td className="py-2 px-3">
                                <span className="inline-flex items-center gap-1 text-sm">
                                  {cost.payment_mode === 'cash' ? (
                                    <Banknote className="h-3 w-3 text-emerald-600" />
                                  ) : (
                                    <CreditCard className="h-3 w-3 text-blue-600" />
                                  )}
                                  {cost.payment_mode}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-amber-600">
                                {formatCurrency(cost.amount)}
                              </td>
                              <td className="py-2 px-3 text-sm text-slate-500">
                                {cost.remark || '-'}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => handleDeleteCost(cost.id)}
                                  data-testid={`delete-cost-${cost.id}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-400">
                      No cost entries yet. Add your first cost entry.
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Payments Tab */}
            <TabsContent value="payments" className="mt-4">
              <Card className="border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg font-semibold">Payment Entries</CardTitle>
                  <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="btn-primary" data-testid="add-payment-btn">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Payment
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Payment Entry</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddPayment} className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label>Amount (BDT) *</Label>
                          <Input
                            type="number"
                            value={paymentForm.amount}
                            onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                            required
                            min="0"
                            step="0.01"
                            data-testid="payment-amount-input"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Payment Date *</Label>
                            <Input
                              type="date"
                              value={paymentForm.payment_date}
                              onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
                              required
                              data-testid="payment-date-input"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Payment Method *</Label>
                            <Select
                              value={paymentForm.payment_method}
                              onValueChange={(value) => setPaymentForm({ ...paymentForm, payment_method: value })}
                            >
                              <SelectTrigger data-testid="payment-method-select">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cash">Cash</SelectItem>
                                <SelectItem value="bank">Bank Transfer</SelectItem>
                                <SelectItem value="mobile_banking">Mobile Banking</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Remark</Label>
                          <Input
                            value={paymentForm.remark}
                            onChange={(e) => setPaymentForm({ ...paymentForm, remark: e.target.value })}
                          />
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                          <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" className="btn-primary" data-testid="submit-payment-btn">
                            Add Payment
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {payments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="table-header text-left py-2 px-3">Date</th>
                            <th className="table-header text-left py-2 px-3">Method</th>
                            <th className="table-header text-right py-2 px-3">Amount</th>
                            <th className="table-header text-left py-2 px-3">Remark</th>
                            <th className="table-header text-center py-2 px-3">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((payment) => (
                            <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                              <td className="py-2 px-3">
                                {formatDate(payment.payment_date)}
                              </td>
                              <td className="py-2 px-3">
                                <span className="inline-flex items-center gap-1 text-sm">
                                  {getPaymentMethodIcon(payment.payment_method)}
                                  {getPaymentMethodLabel(payment.payment_method)}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-emerald-600 font-medium">
                                {formatCurrency(payment.amount)}
                              </td>
                              <td className="py-2 px-3 text-sm text-slate-500">
                                {payment.remark || '-'}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8"
                                    onClick={() => handleDownloadReceipt(payment.id)}
                                    disabled={downloadingReceiptId === payment.id}
                                    data-testid={`print-payment-${payment.id}`}
                                  >
                                    {downloadingReceiptId === payment.id ? 'Printing...' : 'Print'}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => handleDeletePayment(payment.id)}
                                    data-testid={`delete-payment-${payment.id}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-400">
                      No payment entries yet. Add your first payment entry.
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
