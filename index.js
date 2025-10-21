const express = require('express');
const { createSessionToken, redeemSessionToken} = require('@omni-co/embed');
const app = express();
const port = 3001;

//require('dotenv').config(); // Load environment variables
app.use(express.json());

// Omni instance host for your account
const OMNI_HOST = 'newton-energy.omniapp.co';
const OMNI_EMBED_HOST = 'newton-energy.embed-omniapp.co'
// GET route to generate an iframe for an Omni Analytics dashboard
app.get('/embed', async (req, res) => {
  try {
    // Step 1: Create a session token (server-side)
    const sessionResponse = await createSessionToken({
      apiKey: 'omni_osk_2614Ptxa5Skz2TVsUu2wRRLB761ylIpVZIPyz8RAbdVW3GpV0P2gWUsO', 
      host: OMNI_EMBED_HOST , // Your Omni instance
      name:'Alec',
      externalId: 'alec_123', 
      contentPath: '/dashboards/02c75817', 
      userAttributes: {
        can_see_embed_topic: 'Yes',
        market_id: [1,2,3]
      }
    });

    if (!sessionResponse.success || !sessionResponse.sessionToken) {
      throw new Error(`Failed to create session token: ${JSON.stringify(sessionResponse)}`);
    }

    const actualSessionToken = sessionResponse.sessionToken; // Extract the string token
    console.log('Extracted session token:', actualSessionToken); // Debug: Should be a string like 'eyJ...'

    // Step 2: Redeem the session token for an embed URL
    const embedUrl = await redeemSessionToken({
      secret: 'xMNVhi6VPyPUXJ1cjrFSPaIAf0KHp7Vj',
      host: OMNI_EMBED_HOST,
      sessionToken: actualSessionToken,
      dashboardId: '/dashboards/02c75817', 
   //   theme: 'vibes', // Optional: Omni theme
      prefersDark: 'false',
      
    });

    // Send a full HTML page with the iframe
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Newton Dashboard</title>
        <style>
          body { margin: 0; font-family: Arial, sans-serif; }
          h1 { text-align: center; padding: 20px; }
          iframe { display: block; border: none; width: 100%; height: calc(100vh - 80px); }
        </style>
      </head>
      <body>
        <h1>Omni Analytics Dashboard</h1>
        <iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Error generating embed URL:', error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Error</title>
      </head>
      <body>
        <h1>Error</h1>
        <p>Failed to generate dashboard: ${error.message}</p>
      </body>
      </html>
    `);
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
  console.log(`Omni host configured: ${OMNI_HOST}`);
});