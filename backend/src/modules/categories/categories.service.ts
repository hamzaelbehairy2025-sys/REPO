import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findAll(lang?: string): Promise<Category[]> {
    const cats = await this.categoryRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
    if (lang) {
      return cats.map((cat) => {
        const t = cat.translations?.[lang];
        if (t) { cat.name = t.name; if (t.description) cat.description = t.description; }
        return cat;
      });
    }
    return cats;
  }

  async findOne(id: string): Promise<Category> {
    const cat = await this.categoryRepository.findOne({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async create(data: Partial<Category>): Promise<Category> {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cat = this.categoryRepository.create({ ...data, slug });
    return this.categoryRepository.save(cat);
  }

  async update(id: string, data: Partial<Category>): Promise<Category> {
    await this.categoryRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.categoryRepository.delete(id);
  }

  async seed(): Promise<void> {
    const defaults = [
      { name: 'Survival', icon: '⚔️', translations: { es: { name: 'Supervivencia' }, fr: { name: 'Survie' }, de: { name: 'Überleben' }, ar: { name: 'بقاء' }, zh: { name: '生存' } } },
      { name: 'Factions', icon: '🏴', translations: { es: { name: 'Facciones' }, fr: { name: 'Factions' }, de: { name: 'Fraktionen' }, ar: { name: 'فصائل' }, zh: { name: '派系' } } },
      { name: 'SkyBlock', icon: '🌤️', translations: { es: { name: 'SkyBlock' }, fr: { name: 'SkyBlock' }, de: { name: 'SkyBlock' }, ar: { name: 'سكاي بلوك' }, zh: { name: '空岛' } } },
      { name: 'Prison', icon: '⛓️', translations: { es: { name: 'Prisión' }, fr: { name: 'Prison' }, de: { name: 'Gefängnis' }, ar: { name: 'سجن' }, zh: { name: '监狱' } } },
      { name: 'PvP / KitPvP', icon: '🗡️', translations: { es: { name: 'PvP' }, fr: { name: 'PvP' }, de: { name: 'PvP' }, ar: { name: 'قتال لاعب' }, zh: { name: 'PvP' } } },
      { name: 'Creative', icon: '🎨', translations: { es: { name: 'Creativo' }, fr: { name: 'Créatif' }, de: { name: 'Kreativ' }, ar: { name: 'إبداعي' }, zh: { name: '创造' } } },
      { name: 'Minigames', icon: '🎮', translations: { es: { name: 'Minijuegos' }, fr: { name: 'Mini-jeux' }, de: { name: 'Minispiele' }, ar: { name: 'ألعاب صغيرة' }, zh: { name: '小游戏' } } },
      { name: 'RPG', icon: '🧙', translations: { es: { name: 'RPG' }, fr: { name: 'JDR' }, de: { name: 'RPG' }, ar: { name: 'لعبة دور' }, zh: { name: 'RPG' } } },
      { name: 'Plugins & Configs', icon: '🔧', translations: { es: { name: 'Plugins' }, fr: { name: 'Plugins' }, de: { name: 'Plugins' }, ar: { name: 'إضافات' }, zh: { name: '插件' } } },
      { name: 'Custom Services', icon: '⭐', translations: { es: { name: 'Servicios Personalizados' }, fr: { name: 'Services Personnalisés' }, de: { name: 'Benutzerdefiniert' }, ar: { name: 'خدمات مخصصة' }, zh: { name: '定制服务' } } },
    ];

    for (let i = 0; i < defaults.length; i++) {
      const d = defaults[i];
      const exists = await this.categoryRepository.findOne({ where: { name: d.name } });
      if (!exists) {
        await this.create({ ...d, sortOrder: i });
      }
    }
  }
}
