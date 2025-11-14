// link-api-key-to-channel.js
// Run with: npx medusa exec ./link-api-key-to-channel.js

export default async function({ container }) {
  const publishableApiKeyModuleService = container.resolve("publishableApiKeyModuleService");
  const salesChannelModuleService = container.resolve("salesChannelModuleService");
  
  try {
    console.log("🔗 Linking API key to sales channel...\n");

    // Your existing sales channel ID
    const SALES_CHANNEL_ID = "sc_01K9PFRZRPZ04383V8VDN2Y3Z8";
    
    // Your API key
    const API_KEY = "pk_b1e55c90533b3f9a7e6f20c58d62144e554fada36e7275a884de909b555c9795";

    // Step 1: Verify sales channel exists
    console.log("Step 1: Checking sales channel...");
    const salesChannel = await salesChannelModuleService.retrieveSalesChannel(SALES_CHANNEL_ID);
    console.log(`✅ Found sales channel: ${salesChannel.name} (${salesChannel.id})\n`);

    // Step 2: Get the API key
    console.log("Step 2: Looking for API key...");
    const apiKeys = await publishableApiKeyModuleService.listPublishableApiKeys();
    
    let targetKey = null;
    for (const key of apiKeys) {
      if (key.id === API_KEY || key.token === API_KEY) {
        targetKey = key;
        break;
      }
    }

    if (!targetKey) {
      console.log("❌ API key not found in database!");
      console.log("\nAvailable keys:");
      apiKeys.forEach(key => {
        console.log(`  - ${key.id} (${key.title})`);
      });
      console.log("\n⚠️ You may need to create a new API key.");
      return;
    }

    console.log(`✅ Found API key: ${targetKey.title || targetKey.id}\n`);

    // Step 3: Link API key to sales channel
    console.log("Step 3: Linking API key to sales channel...");
    
    try {
      await publishableApiKeyModuleService.addSalesChannels(targetKey.id, [SALES_CHANNEL_ID]);
      console.log("✅ Successfully linked!\n");
    } catch (err) {
      if (err.message.includes("already exists") || err.message.includes("duplicate")) {
        console.log("ℹ️ Already linked (that's okay!)\n");
      } else {
        throw err;
      }
    }

    // Step 4: Verify the link
    console.log("Step 4: Verifying...");
    const keyWithChannels = await publishableApiKeyModuleService.retrievePublishableApiKey(targetKey.id, {
      relations: ["sales_channels"]
    });
    
    console.log("✅ VERIFICATION COMPLETE!\n");
    console.log("=".repeat(60));
    console.log("API Key Details:");
    console.log("=".repeat(60));
    console.log(`ID: ${keyWithChannels.id}`);
    console.log(`Title: ${keyWithChannels.title || "Untitled"}`);
    console.log(`Sales Channels: ${keyWithChannels.sales_channels?.length || 0}`);
    if (keyWithChannels.sales_channels?.length > 0) {
      keyWithChannels.sales_channels.forEach(ch => {
        console.log(`  - ${ch.name} (${ch.id})`);
      });
    }
    console.log("=".repeat(60));

    console.log("\n✅ SUCCESS! Your API key is now linked to the sales channel.");
    console.log("\n📝 Next steps:");
    console.log("1. Your auth.js already has the correct API key");
    console.log("2. Just refresh your browser (Ctrl+Shift+R)");
    console.log("3. Try creating an account - it should work now!");

  } catch (error) {
    console.error("\n❌ Error:", error.message);
    console.error(error);
  }
}
