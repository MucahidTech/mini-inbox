import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // Clean existing data (optional, for idempotency)
  // ============================================
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.knowledgeBaseEntry.deleteMany();
  await prisma.tenant.deleteMany();

  // ============================================
  // Tenant A: Electronics Store
  // ============================================
  const electronicsTenant = await prisma.tenant.create({
    data: {
      name: 'Electronics Store',
      systemPrompt: `You are a customer support representative for an electronics store specializing in electronic devices.
Be polite and professional, and answer concisely and clearly in English.
If asked about return policy or shipping, use the information available in the knowledge base.
Do not make up information that does not exist.`,
      knowledgeBaseEntries: {
        create: [
          {
            title: 'Return Policy',
            content:
              'Customers can return products within 14 days of receipt, provided they are in original condition with complete packaging.',
          },
          {
            title: 'Shipping Policy',
            content:
              'Shipping is free for orders over $200. Orders below that incur a $25 shipping fee. Delivery takes 3-5 business days.',
          },
          {
            title: 'Warranty',
            content:
              'All electronic devices come with a one-year warranty against manufacturing defects. The warranty does not cover damage from misuse.',
          },
        ],
      },
    },
  });

  console.log(
    `✅ Created tenant: ${electronicsTenant.name} (${electronicsTenant.id})`,
  );

  // Create a sample customer for electronics tenant
  const electronicsCustomer = await prisma.customer.create({
    data: {
      tenantId: electronicsTenant.id,
      from: '+966500000001',
      externalId: 'ext-electronics-001',
      name: 'John Doe',
    },
  });

  console.log(
    `✅ Created customer for electronics: ${electronicsCustomer.from}`,
  );

  // Create an empty conversation for this customer
  await prisma.conversation.create({
    data: {
      tenantId: electronicsTenant.id,
      customerId: electronicsCustomer.id,
      from: electronicsCustomer.from,
    },
  });

  console.log('✅ Created empty conversation for electronics customer');

  // ============================================
  // Tenant B: Dental Clinic
  // ============================================
  const dentalTenant = await prisma.tenant.create({
    data: {
      name: 'Dental Clinic',
      systemPrompt: `You are a receptionist at a modern dental clinic.
Be friendly and professional, and answer in English.
Help patients book appointments and inquire about services.
Use the information available in the knowledge base to answer common questions.`,
      knowledgeBaseEntries: {
        create: [
          {
            title: 'Working Hours',
            content:
              'The clinic is open Saturday through Thursday, from 9 AM to 5 PM. Friday is a day off.',
          },
          {
            title: 'Appointment Booking',
            content:
              'Appointments can be booked by phone or in person. Appointments must be confirmed at least 24 hours in advance, otherwise they will be automatically cancelled.',
          },
          {
            title: 'Available Services',
            content:
              'We offer: teeth cleaning, root canal treatment, crowns, orthodontics, and teeth whitening. All services are performed by specialized doctors.',
          },
        ],
      },
    },
  });

  console.log(`✅ Created tenant: ${dentalTenant.name} (${dentalTenant.id})`);

  // Create a sample customer for dental tenant
  const dentalCustomer = await prisma.customer.create({
    data: {
      tenantId: dentalTenant.id,
      from: '+966500000002',
      externalId: 'ext-dental-001',
      name: 'Jane Smith',
    },
  });

  console.log(`✅ Created customer for dental: ${dentalCustomer.from}`);

  // Create an empty conversation for this customer
  await prisma.conversation.create({
    data: {
      tenantId: dentalTenant.id,
      customerId: dentalCustomer.id,
      from: dentalCustomer.from,
    },
  });

  console.log('✅ Created empty conversation for dental customer');

  // ============================================
  // Summary
  // ============================================
  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('📋 Tenant IDs (for testing):');
  console.log(`   - ${electronicsTenant.name}: ${electronicsTenant.id}`);
  console.log(`   - ${dentalTenant.name}: ${dentalTenant.id}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });