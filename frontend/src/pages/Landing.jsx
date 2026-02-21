import React from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from '../components/ScrollReveal';

const HERO_IMG = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920';
const ABOUT_IMG = 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800';

export default function Landing() {
  return (
    <div className="min-h-screen font-['Poppins',sans-serif]">
      {/* Sticky Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-emerald-700">Care Connect</Link>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Home</a>
            <a href="#about" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">About</a>
            <a href="#services" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Services</a>
            <a href="#contact" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Contact</a>
          </nav>
          <Link to="/register" className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-md hover:shadow-lg">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero - Full Screen */}
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center px-4"
        style={{
          background: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${HERO_IMG}) center/cover no-repeat`
        }}
      >
        <div className="max-w-4xl mx-auto text-center text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Smart Rural Healthcare Monitoring Platform
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-10 max-w-2xl mx-auto">
            Book appointments, track health vitals, and manage digital medical records — all in one place for rural communities.
          </p>
          <Link
            to="/register"
            className="inline-block px-12 py-4 rounded-xl bg-emerald-600 text-white font-bold text-lg hover:bg-emerald-500 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 order-2 lg:order-1">
              <img
                src={ABOUT_IMG}
                alt="Healthcare"
                className="w-full rounded-2xl shadow-xl object-cover max-h-[400px]"
              />
            </div>
            <div className="flex-1 order-1 lg:order-2">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">About Care Connect</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-6">
                Care Connect brings smart healthcare to rural areas. Our platform enables seamless appointment booking, 
                continuous health monitoring, and secure digital medical records.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 flex-shrink-0" />
                  <span className="text-slate-600"><strong className="text-slate-800">Appointment Booking</strong> — Schedule in-person or teleconsultation with local doctors.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 flex-shrink-0" />
                  <span className="text-slate-600"><strong className="text-slate-800">Continuous Monitoring</strong> — Track blood pressure, sugar, heart rate, and more.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 flex-shrink-0" />
                  <span className="text-slate-600"><strong className="text-slate-800">Digital Medical Records</strong> — Prescriptions, diagnosis, and lab reports in one place.</span>
                </li>
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Features */}
      <section id="services" className="py-24 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-slate-800 text-center mb-16">Our Services</h2>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-8">
            <ScrollReveal>
              <div className="rounded-2xl shadow-lg p-8 bg-white border border-slate-100 hover:shadow-xl hover:border-emerald-100 transition-all group">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6 group-hover:bg-emerald-100 transition-colors">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Appointment Scheduling</h3>
                <p className="text-slate-600">Book and manage appointments with doctors. Choose in-person or teleconsultation slots.</p>
              </div>
            </ScrollReveal>
            <ScrollReveal>
              <div className="rounded-2xl shadow-lg p-8 bg-white border border-slate-100 hover:shadow-xl hover:border-emerald-100 transition-all group">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6 group-hover:bg-emerald-100 transition-colors">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Health Monitoring</h3>
                <p className="text-slate-600">Log vitals and track trends. Get alerts for abnormal readings and risk assessment.</p>
              </div>
            </ScrollReveal>
            <ScrollReveal>
              <div className="rounded-2xl shadow-lg p-8 bg-white border border-slate-100 hover:shadow-xl hover:border-emerald-100 transition-all group">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6 group-hover:bg-emerald-100 transition-colors">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Digital Prescriptions</h3>
                <p className="text-slate-600">Access prescriptions, diagnosis history, and lab reports securely online.</p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="py-6 px-4 bg-slate-800 text-white text-center text-sm">
        © 2026 Care Connect | Contact: <a href="mailto:careconnect@email.com" className="text-emerald-400 hover:underline">careconnect@email.com</a> | +91-1800-123-4567
      </footer>
    </div>
  );
}
