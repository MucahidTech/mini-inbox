import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant-context';
import { Customer } from '@prisma/client';

@Injectable()
export class CustomerService {
  private readonly logger = new Logger(CustomerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findOrCreateCustomer(
    from: string,
    externalId?: string | null,
    name?: string,
  ): Promise<Customer> {
    // 1. Try to find by 'from'
    let customer = await this.prisma.tenantExt.customer.findFirst({
      where: { from },
    });

    if (customer) {
      this.logger.debug(`Found existing customer by from: ${customer.id}`);
      return customer;
    }

    // 2. If externalId provided, try to find by it
    if (externalId) {
      customer = await this.prisma.tenantExt.customer.findFirst({
        where: { externalId },
      });

      if (customer) {
        this.logger.debug(
          `Found customer by externalId, updating from: ${customer.id}`,
        );
        return this.prisma.tenantExt.customer.update({
          where: { id: customer.id },
          data: {
            from,
            ...(name && { name }),
          },
        });
      }
    }

    // 3. Create new customer
    const tenantId = TenantContext.getTenantId();
    if (!tenantId) {
      throw new Error(
        '[CustomerService] No tenantId in context while creating customer.',
      );
    }

    this.logger.debug(`Creating new customer for from: ${from}`);
    return this.prisma.tenantExt.customer.create({
      data: {
        tenantId,
        from,
        externalId: externalId ?? null,
        name: name ?? from,
      },
    });
  }
}
