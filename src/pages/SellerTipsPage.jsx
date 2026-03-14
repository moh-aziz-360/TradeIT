import React from 'react';
import { FaArrowRight, FaBolt, FaBoxOpen, FaChartLine, FaShieldAlt, FaStore, FaTags, FaUsers } from 'react-icons/fa';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import './SellerTips.css';

const tips = [
    {
        icon: <FaBoxOpen />,
        title: 'List clear product details',
        text: 'Use precise titles, real photos, and honest condition notes so buyers know exactly what they are getting.',
    },
    {
        icon: <FaTags />,
        title: 'Price for quick campus sales',
        text: 'Compare similar listings and keep pricing competitive to move inventory faster inside the student market.',
    },
    {
        icon: <FaShieldAlt />,
        title: 'Build trust with responsiveness',
        text: 'Reply quickly, confirm pickup details clearly, and keep your listing status updated after every sale.',
    },
    {
        icon: <FaChartLine />,
        title: 'Refresh winning listings',
        text: 'Update top-performing products with better photos, clearer benefits, and small price improvements over time.',
    },
];

const SellerTipsPage = () => {
    const { isSeller } = useAuth();
    const sellerEntryPath = isSeller ? '/seller/dashboard' : '/register?role=seller';
    const primaryLabel = isSeller ? 'Open Seller Dashboard' : 'Start Selling Free';

    return (
        <div className="seller-tips-page">
            <section className="seller-tips-hero">
                <div className="container seller-tips-hero-inner">
                    <div className="seller-tips-copy">
                        <span className="seller-tips-kicker">Seller Guide</span>
                        <h1>Seller tips that help you launch faster and sell smarter.</h1>
                        <p>
                            Learn how to create better listings, earn buyer trust, and grow your campus storefront with simple habits that improve every sale.
                        </p>
                        <div className="seller-tips-actions">
                            <Button variant="primary" to={sellerEntryPath}>{primaryLabel} <FaArrowRight /></Button>
                            <Button variant="ghost" to="/products">Browse Marketplace</Button>
                        </div>
                    </div>
                    <div className="seller-tips-highlight-card">
                        <div className="seller-tips-highlight-icon"><FaStore /></div>
                        <strong>What strong sellers do</strong>
                        <p>Use clean photos, short response times, and realistic pricing to convert more visitors into buyers.</p>
                        <div className="seller-tips-mini-stats">
                            <span><FaUsers /> Trusted buyer interactions</span>
                            <span><FaBolt /> Faster listing turnaround</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="seller-tips-grid-section">
                <div className="container">
                    <div className="seller-tips-grid">
                        {tips.map((tip) => (
                            <article className="seller-tip-card" key={tip.title}>
                                <div className="seller-tip-icon">{tip.icon}</div>
                                <h2>{tip.title}</h2>
                                <p>{tip.text}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="seller-tips-checklist-section">
                <div className="container seller-tips-checklist-card">
                    <div>
                        <span className="seller-tips-kicker alt">Quick checklist</span>
                        <h2>Before you publish your first listing</h2>
                    </div>
                    <div className="seller-tips-checklist">
                        <p>Use at least 3 clear photos with good lighting.</p>
                        <p>Write the item condition in plain, honest language.</p>
                        <p>Set a pickup or delivery option buyers can understand quickly.</p>
                        <p>Check pricing against similar products already listed.</p>
                    </div>
                </div>
            </section>

            <section className="seller-tips-cta-section">
                <div className="container seller-tips-cta-card">
                    <div>
                        <span className="seller-tips-kicker alt">Ready to launch</span>
                        <h2>Set up your seller account and start listing today.</h2>
                        <p>Use the same account if you are already signed in, or create a fresh seller account if you are new.</p>
                    </div>
                    <Button variant="primary" to={sellerEntryPath}>{primaryLabel}</Button>
                </div>
            </section>
        </div>
    );
};

export default SellerTipsPage;