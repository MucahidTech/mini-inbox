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
      name: 'متجر الإلكترونيات',
      systemPrompt: `أنت ممثل خدمة عملاء لمتجر إلكترونيات متخصص في بيع الأجهزة الإلكترونية.
كن مهذبًا ومحترفًا، وأجب بإيجاز ووضوح باللغة العربية.
إذا سُئلت عن سياسة الإرجاع أو الشحن، استخدم المعلومات المتوفرة في قاعدة المعرفة.
لا تختلق معلومات غير موجودة.`,
      knowledgeBaseEntries: {
        create: [
          {
            title: 'سياسة الإرجاع',
            content:
              'يمكن للعملاء إرجاع المنتجات خلال 14 يومًا من تاريخ الاستلام بشرط أن تكون في حالتها الأصلية مع العبوة الكاملة.',
          },
          {
            title: 'سياسة الشحن',
            content:
              'الشحن مجاني للطلبات التي تزيد قيمتها عن 200 ريال. الطلبات الأقل من ذلك تُطبق عليها رسوم شحن قدرها 25 ريالًا. التوصيل خلال 3-5 أيام عمل.',
          },
          {
            title: 'الضمان',
            content:
              'جميع الأجهزة الإلكترونية تأتي مع ضمان لمدة سنة كاملة ضد عيوب التصنيع. الضمان لا يغطي الأضرار الناتجة عن سوء الاستخدام.',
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
      name: 'عبدالله محمد',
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
      name: 'عيادة الأسنان',
      systemPrompt: `أنت موظف استقبال في عيادة أسنان حديثة.
كن ودودًا واحترافيًا، وأجب باللغة العربية.
ساعد المرضى في حجز المواعيد والاستفسار عن الخدمات.
استخدم المعلومات المتوفرة في قاعدة المعرفة للإجابة عن الأسئلة الشائعة.`,
      knowledgeBaseEntries: {
        create: [
          {
            title: 'ساعات العمل',
            content:
              'العيادة مفتوحة من السبت إلى الخميس، من الساعة 9 صباحًا حتى 5 مساءً. الجمعة إجازة.',
          },
          {
            title: 'حجز المواعيد',
            content:
              'يمكن حجز المواعيد عبر الهاتف أو الحضور شخصيًا. يجب تأكيد الموعد قبل 24 ساعة على الأقل، وإلا سيتم إلغاؤه تلقائيًا.',
          },
          {
            title: 'الخدمات المتاحة',
            content:
              'نقدم خدمات: تنظيف الأسنان، حشو العصب، التركيبات، التقويم، وتبييض الأسنان. جميع الخدمات تتم على يد أطباء متخصصين.',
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
      name: 'سارة أحمد',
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
