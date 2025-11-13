// server.js
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Example website info database
const websiteInfo = {
    services: "BeJet offers private jet charters, elite ground transport, 24/7 concierge, and gourmet catering.",
    about: "BeJet redefines luxury air travel with modern aircraft and personalized services.",
    pricing: "Our plans: Starter - $299, Pro - $699, Premium - $1299.",
    contact: "Contact us at info@bejet.com or call +123 456 7890."
};

// Simple memory to store name/email (for demo)
let userInfo = {};

app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    const msgLower = message.toLowerCase();

    let reply;

    // Keyword matching
    if (msgLower.includes("service") || msgLower.includes("offer")) {
        reply = websiteInfo.services;
    } else if (msgLower.includes("about")) {
        reply = websiteInfo.about;
    } else if (msgLower.includes("price") || msgLower.includes("plan")) {
        reply = websiteInfo.pricing;
    } else if (msgLower.includes("contact")) {
        reply = websiteInfo.contact;
    } else {
        // Check if user already provided name
        if (!userInfo.name) {
            userInfo.name = message;
            reply = `Thank you! We received your name: ${message}. Please provide your email.`;
        } 
        // Check if user provided email
        else if (!userInfo.email) {
            userInfo.email = message;
            reply = `Thank you! We received your info: ${userInfo.name}, ${userInfo.email}. Our team will contact you soon.`;
            // Reset info for next session
            userInfo = {};
        } 
        else {
            reply = "Sorry, I cannot answer that. Please provide your name and email, and we will get back to you.";
        }
    }

    res.json({ reply });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
