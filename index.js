require('dotenv').config();
const { Nango } = require('@nangohq/node');
const nango = new Nango({ secretKey: process.env.NANGO_SECRET_KEY });
async function getGmailMessages() {
    try {
        console.log('Connecting to Gmail via Nango...\n');

       
        const connectionId = process.env.CONNECTION_ID;
        const integrationId = 'google-mail';

       
        const response = await nango.get({
            providerConfigKey: integrationId,
            connectionId: connectionId,
            endpoint: '/gmail/v1/users/me/messages',
            params: {
                maxResults: '5' 
            }
        });

        console.log('Successfully connected to Gmail!\n');
        console.log('Fetching your latest 5 email messages...\n');

        if (response.data.messages && response.data.messages.length > 0) {
            console.log(`Found ${response.data.messages.length} messages:\n`);

           
            for (let i = 0; i < response.data.messages.length; i++) {
                const messageId = response.data.messages[i].id;
                
                
                const messageDetails = await nango.get({
                    providerConfigKey: integrationId,
                    connectionId: connectionId,
                    endpoint: `/gmail/v1/users/me/messages/${messageId}`,
                    params: {
                        format: 'full'
                    }
                });

                
                const payload = messageDetails.data.payload || {};
                const headers = payload.headers || [];
                
                const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
                const from = headers.find(h => h.name === 'From')?.value || 'Unknown';
                const date = headers.find(h => h.name === 'Date')?.value || 'Unknown Date';

                console.log(`${i + 1}.Email:`);
                console.log(`   Subject: ${subject}`);
                console.log(`   From: ${from}`);
                console.log(`   Date: ${date}`);
                console.log('   ---');
            }

            console.log('\n Successfully retrieved your emails!');
        } else {
            console.log('No messages found in your Gmail inbox.');
        }

    } catch (error) {
        console.error('Error occurred:');
        console.error('Error message:', error.message);
        
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

console.log('Starting Gmail Integration Test...\n');
getGmailMessages();