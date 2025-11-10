import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SHOPIFY_ADMIN_API_TOKEN = Deno.env.get('SHOPIFY_ADMIN_API_TOKEN');
const SHOPIFY_STORE_DOMAIN = 'store-order-radar-yu8qg.myshopify.com';
const SHOPIFY_API_VERSION = '2025-07';

// GraphQL query to fetch orders from last 60 days
const GET_ORDERS_QUERY = `
  query GetOrders($query: String) {
    orders(first: 250, query: $query) {
      edges {
        node {
          id
          name
          createdAt
          displayFinancialStatus
          displayFulfillmentStatus
          customer {
            displayName
            email
          }
          totalPriceSet {
            shopMoney {
              amount
              currencyCode
            }
          }
          lineItems(first: 100) {
            edges {
              node {
                id
                title
                quantity
              }
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting Shopify orders sync...');

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Calculate date for 60 days ago
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
    const query = `created_at:>='${sixtyDaysAgo.toISOString()}'`;

    // Fetch orders from Shopify Admin API
    const shopifyResponse = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': SHOPIFY_ADMIN_API_TOKEN!,
        },
        body: JSON.stringify({
          query: GET_ORDERS_QUERY,
          variables: { query },
        }),
      }
    );

    if (!shopifyResponse.ok) {
      const errorText = await shopifyResponse.text();
      console.error('Shopify API error:', errorText);
      throw new Error(`Shopify API request failed: ${shopifyResponse.status} ${errorText}`);
    }

    const shopifyData = await shopifyResponse.json();
    
    if (shopifyData.errors) {
      console.error('Shopify GraphQL errors:', shopifyData.errors);
      throw new Error(`Shopify GraphQL errors: ${JSON.stringify(shopifyData.errors)}`);
    }

    const orders = shopifyData.data?.orders?.edges || [];
    console.log(`Found ${orders.length} orders to sync`);

    // Transform and insert orders into database
    const ordersToInsert = orders.map((edge: any) => {
      const order = edge.node;
      return {
        shop: SHOPIFY_STORE_DOMAIN,
        order_id: order.id,
        order_number: order.name,
        customer_name: order.customer?.displayName || null,
        customer_email: order.customer?.email || null,
        financial_status: order.displayFinancialStatus,
        fulfillment_status: order.displayFulfillmentStatus,
        total_price: parseFloat(order.totalPriceSet?.shopMoney?.amount || '0'),
        currency: order.totalPriceSet?.shopMoney?.currencyCode || 'USD',
        line_items_count: order.lineItems?.edges?.length || 0,
        created_at: order.createdAt,
      };
    });

    // Upsert orders (insert or update if exists)
    if (ordersToInsert.length > 0) {
      const { data, error } = await supabaseClient
        .from('orders')
        .upsert(ordersToInsert, {
          onConflict: 'order_id',
          ignoreDuplicates: false,
        });

      if (error) {
        console.error('Database insert error:', error);
        throw error;
      }

      console.log(`Successfully synced ${ordersToInsert.length} orders`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully synced ${ordersToInsert.length} orders`,
        orderCount: ordersToInsert.length,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in sync-shopify-orders function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
