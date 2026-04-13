import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Building2, ChartBar, FileText, Receipt, ArrowRight, CheckCircle } from 'lucide-react';
import whiteLogo from '../assets/urbanwhitelogo.png';

const LOGO_URL = "https://customer-assets.emergentagent.com/job_5570223f-9857-4032-90cd-6f5437a383e9/artifacts/z5c45tq6_logo.png";
const HERO_BG = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80";

const features = [
  {
    icon: Building2,
    title: "Project Management",
    description: "Create and manage real estate projects with complete client information and tracking."
  },
  {
    icon: ChartBar,
    title: "Financial Dashboard",
    description: "Track profits, expenses, and payments with intuitive charts and reports."
  },
  {
    icon: FileText,
    title: "Letterhead Generator",
    description: "Create professional letterheads with company branding and download as PDF."
  },
  {
    icon: Receipt,
    title: "Quotation System",
    description: "Generate detailed quotations with automatic total calculations."
  }
];

const benefits = [
  "Complete project financial tracking",
  "PDF report generation",
  "Professional document templates",
  "Real-time dashboard analytics",
  "Secure admin authentication",
  "Mobile-responsive design"
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src={whiteLogo} alt="Urban Sight" className="h-10 w-auto" />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                data-testid="nav-client-login-btn"
                onClick={() => navigate('/client/login')}
                className="rounded-md px-4"
              >
                Client Login
              </Button>
              <Button
                variant="outline"
                data-testid="nav-client-register-btn"
                onClick={() => navigate('/client/register')}
                className="rounded-md px-4"
              >
                Client Register
              </Button>
              <Button 
                data-testid="nav-login-btn"
                onClick={() => navigate('/login')}
                className="btn-primary rounded-md px-6"
              >
                Admin Login
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section 
        className="relative min-h-[90vh] flex items-center justify-center pt-16"
        style={{
          backgroundImage: `url(${HERO_BG})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 hero-gradient"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <img src={whiteLogo} alt="Urban Sight" className="h-20 w-auto mx-auto mb-8" />
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Enterprise Resource Planning
            <span className="block text-blue-300">for Real Estate</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-200 mb-10 max-w-2xl mx-auto">
            Streamline your real estate business with our comprehensive ERP solution. 
            Manage projects, track finances, and generate professional documents all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              data-testid="hero-login-btn"
              onClick={() => navigate('/login')}
              size="lg"
              className="btn-primary rounded-md px-8 py-6 text-lg group"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Everything you need to manage your real estate business efficiently.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-slate-50 rounded-xl p-6 border border-slate-200 card-hover"
                data-testid={`feature-card-${index}`}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                Why Choose Urban Sight ERP?
              </h2>
              <p className="text-slate-300 text-lg mb-8">
                Built specifically for real estate businesses, our ERP system helps you 
                stay organized, make data-driven decisions, and grow your business.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                    <span className="text-slate-200">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-8 border border-primary/20">
                <img 
                  src={whiteLogo} 
                  alt="Urban Sight Logo" 
                  className="w-full max-w-xs mx-auto opacity-80"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Business?
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Join Urban Sight and take control of your real estate operations today.
          </p>
          <Button 
            data-testid="cta-login-btn"
            onClick={() => navigate('/login')}
            size="lg"
            className="bg-white text-primary hover:bg-slate-100 rounded-md px-8 py-6 text-lg font-semibold"
          >
            Login to Dashboard
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="Urban Sight" className="h-10 w-auto" />
            </div>
            <p className="text-slate-400 text-sm">
              (c) 2024 URBAN SIGHT Real Estate LTD. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
