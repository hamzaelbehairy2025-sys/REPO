import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
  }) {
    const { page = 1, limit = 20, search, role } = query;
    const qb = this.userRepository.createQueryBuilder('user');

    if (search) {
      qb.where(
        'user.email ILIKE :search OR user.username ILIKE :search',
        { search: `%${search}%` },
      );
    }
    if (role) qb.andWhere('user.role = :role', { role });

    qb.orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User not found`);
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async updateProfile(
    id: string,
    data: Partial<Pick<User, 'username' | 'firstName' | 'lastName' | 'avatar' | 'language' | 'timezone' | 'country' | 'preferences'>>,
  ): Promise<User> {
    await this.userRepository.update(id, data);
    return this.findOne(id);
  }

  async updateRole(adminId: string, userId: string, role: UserRole): Promise<User> {
    const admin = await this.findOne(adminId);
    if (admin.role !== UserRole.ADMIN) throw new ForbiddenException();
    await this.userRepository.update(userId, { role });
    return this.findOne(userId);
  }

  async deactivate(adminId: string, userId: string): Promise<void> {
    const admin = await this.findOne(adminId);
    if (admin.role !== UserRole.ADMIN) throw new ForbiddenException();
    await this.userRepository.update(userId, { isActive: false });
  }

  async getStats() {
    const total = await this.userRepository.count();
    const active = await this.userRepository.count({ where: { isActive: true } });
    const admins = await this.userRepository.count({ where: { role: UserRole.ADMIN } });
    const recentUsers = await this.userRepository.find({
      order: { createdAt: 'DESC' },
      take: 5,
    });
    return { total, active, admins, recentUsers };
  }
}
