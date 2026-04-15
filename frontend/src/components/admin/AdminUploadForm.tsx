'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Upload, X, ImagePlus, FileArchive, Loader2, Check,
  AlertCircle, GripVertical, Star, Tag, DollarSign,
  FileText, Settings, Eye, Send,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  shortDescription: z.string().max(300).optional(),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  salePrice: z.number().min(0).optional(),
  isOnSale: z.boolean().optional(),
  type: z.enum(['premade', 'custom', 'plugin', 'map', 'texture_pack', 'service']),
  status: z.enum(['draft', 'active', 'inactive']).default('active'),
  serverVersion: z.string().optional(),
  categoryId: z.string().optional(),
  tags: z.string().optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  maxPlayers: z.string().optional(),
  ramRequired: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface UploadedImage {
  url: string;
  key: string;
  alt: string;
  isPrimary: boolean;
  order: number;
  file?: File;
  uploading?: boolean;
}

export default function AdminUploadForm() {
  const t = useTranslations('admin');
  const qc = useQueryClient();

  const [images, setImages] = useState<UploadedImage[]>([]);
  const [productFile, setProductFile] = useState<{
    url: string; key: string; name: string; size: number; uploading?: boolean;
  } | null>(null);
  const [fileUploadProgress, setFileUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState<'basic' | 'media' | 'seo' | 'settings'>('basic');

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.categories.list() as any,
  });
  const categories = catData?.data || catData || [];

  const { register, handleSubmit, control, watch, setValue, reset,
    formState: { errors, isValid } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'premade',
      status: 'active',
      isOnSale: false,
      isFeatured: false,
    },
  });

  const isOnSale = watch('isOnSale');
  const imagesValid = images.length >= 5;

  // ─── Image dropzone ────────────────────────────────────────────────
  const onDropImages = useCallback(async (accepted: File[]) => {
    if (images.length + accepted.length > 20) {
      toast.error('Maximum 20 images allowed'); return;
    }

    const newImages: UploadedImage[] = accepted.map((f, i) => ({
      url: URL.createObjectURL(f),
      key: '',
      alt: f.name,
      isPrimary: images.length === 0 && i === 0,
      order: images.length + i,
      file: f,
      uploading: true,
    }));

    setImages((prev) => [...prev, ...newImages]);

    // Upload each image
    for (let i = 0; i < accepted.length; i++) {
      try {
        const res = await api.uploads.image(accepted[i]) as any;
        const uploaded = res?.data || res;
        setImages((prev) =>
          prev.map((img, idx) =>
            idx === images.length + i
              ? { ...img, url: uploaded.url, key: uploaded.key, uploading: false }
              : img,
          ),
        );
      } catch (e) {
        toast.error(`Failed to upload ${accepted[i].name}`);
        setImages((prev) => prev.filter((_, idx) => idx !== images.length + i));
      }
    }
  }, [images.length]);

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } =
    useDropzone({
      onDrop: onDropImages,
      accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'] },
      maxFiles: 20,
    });

  // ─── Product file dropzone ─────────────────────────────────────────
  const onDropFile = useCallback(async (accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;

    setProductFile({ url: '', key: '', name: file.name, size: file.size, uploading: true });
    setFileUploadProgress(0);

    try {
      const res = await api.uploads.productFile(file, setFileUploadProgress) as any;
      const uploaded = res?.data || res;
      setProductFile({
        url: uploaded.url,
        key: uploaded.key,
        name: uploaded.fileName,
        size: uploaded.fileSize,
        uploading: false,
      });
      toast.success('Product file uploaded!');
    } catch (e: any) {
      toast.error(e.message || 'File upload failed');
      setProductFile(null);
    }
  }, []);

  const { getRootProps: getFileRootProps, getInputProps: getFileInputProps, isDragActive: isFileDragActive } =
    useDropzone({
      onDrop: onDropFile,
      accept: {
        'application/zip': ['.zip'],
        'application/x-zip-compressed': ['.zip'],
        'application/octet-stream': ['.zip', '.rar'],
      },
      maxFiles: 1,
      maxSize: 500 * 1024 * 1024,
    });

  const removeImage = (index: number) => {
    const img = images[index];
    if (img.key) api.uploads.delete(img.key).catch(() => {});
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (img.isPrimary && next.length > 0) next[0].isPrimary = true;
      return next.map((im, i) => ({ ...im, order: i }));
    });
  };

  const setPrimary = (index: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, isPrimary: i === index })));
  };

  // ─── Submit ────────────────────────────────────────────────────────
  const onSubmit = async (data: FormData) => {
    if (!imagesValid) {
      toast.error(t('imagesRequired')); return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...data,
        price: Number(data.price),
        salePrice: data.salePrice ? Number(data.salePrice) : undefined,
        images: images.filter((img) => img.key).map((img) => ({
          url: img.url,
          key: img.key,
          alt: img.alt,
          isPrimary: img.isPrimary,
          order: img.order,
        })),
        fileUrl: productFile?.url,
        fileKey: productFile?.key,
        fileName: productFile?.name,
        fileSize: productFile?.size,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        specifications: {
          players: data.maxPlayers,
          ram: data.ramRequired,
        },
      };

      await api.products.create(payload);
      toast.success(data.status === 'active' ? t('productPublished') : t('productSaved'));

      // Reset form
      reset();
      setImages([]);
      setProductFile(null);
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['featured-products'] });
    } catch (e: any) {
      toast.error(e.message || 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    { id: 'basic', icon: FileText, label: 'Basic Info' },
    { id: 'media', icon: ImagePlus, label: 'Media & Files' },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: 'seo', icon: Eye, label: 'SEO' },
  ] as const;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-white">{t('uploadProduct')}</h1>
        <p className="text-surface-400 text-sm mt-1">
          Fill in all fields carefully. At least 5 images are required.
        </p>
      </div>

      {/* Section nav */}
      <div className="flex gap-1 bg-surface-800/50 rounded-xl p-1 mb-8 overflow-x-auto no-scrollbar">
        {sections.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
                       whitespace-nowrap transition-all flex-shrink-0
                       ${activeSection === id
                         ? 'bg-brand-600 text-white'
                         : 'text-surface-400 hover:text-surface-200'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          {/* ── BASIC INFO ── */}
          {activeSection === 'basic' && (
            <motion.div
              key="basic"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <div className="lg:col-span-2">
                <label className="label">{t('productTitle')} *</label>
                <input
                  {...register('title')}
                  className={`input text-lg ${errors.title ? 'input-error' : ''}`}
                  placeholder="e.g. Premium Survival Server Setup"
                />
                {errors.title && <p className="error-text">{errors.title.message}</p>}
              </div>

              <div className="lg:col-span-2">
                <label className="label">Short Description</label>
                <input
                  {...register('shortDescription')}
                  className="input"
                  placeholder="One-line summary (shown in product cards)"
                  maxLength={300}
                />
              </div>

              <div className="lg:col-span-2">
                <label className="label">{t('productDesc')} *</label>
                <textarea
                  {...register('description')}
                  className={`input resize-none ${errors.description ? 'input-error' : ''}`}
                  rows={8}
                  placeholder="Detailed description of what's included, features, requirements..."
                />
                {errors.description && <p className="error-text">{errors.description.message}</p>}
              </div>

              <div>
                <label className="label">{t('productPrice')} *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                  <input
                    {...register('price', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    min="0"
                    className={`input pl-9 ${errors.price ? 'input-error' : ''}`}
                    placeholder="29.99"
                  />
                </div>
                {errors.price && <p className="error-text">{errors.price.message}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">{t('salePrice')}</label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('isOnSale')} className="w-4 h-4 rounded accent-brand-500" />
                    <span className="text-xs text-surface-400">{t('isOnSale')}</span>
                  </label>
                </div>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                  <input
                    {...register('salePrice', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    min="0"
                    disabled={!isOnSale}
                    className="input pl-9 disabled:opacity-40"
                    placeholder="19.99"
                  />
                </div>
              </div>

              <div>
                <label className="label">{t('productType')} *</label>
                <select {...register('type')} className="input">
                  {['premade', 'custom', 'plugin', 'map', 'texture_pack', 'service'].map((v) => (
                    <option key={v} value={v}>
                      {v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">{t('productCategory')}</label>
                <select {...register('categoryId')} className="input">
                  <option value="">Select a category</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">{t('serverVersion')}</label>
                <select {...register('serverVersion')} className="input">
                  {['java_1.20', 'java_1.19', 'java_1.18', 'bedrock', 'both'].map((v) => (
                    <option key={v} value={v}>{v.replace(/_/g, ' ').toUpperCase()}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">{t('tags')}</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                  <input
                    {...register('tags')}
                    className="input pl-9"
                    placeholder={t('tagsPlaceholder')}
                  />
                </div>
                <p className="text-xs text-surface-600 mt-1">Comma-separated tags</p>
              </div>

              <div>
                <label className="label">{t('maxPlayers')}</label>
                <input {...register('maxPlayers')} className="input" placeholder="e.g. 100-500" />
              </div>

              <div>
                <label className="label">{t('ramRequired')}</label>
                <input {...register('ramRequired')} className="input" placeholder="e.g. 4GB minimum" />
              </div>
            </motion.div>
          )}

          {/* ── MEDIA ── */}
          {activeSection === 'media' && (
            <motion.div
              key="media"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="label mb-0">
                    {t('productImages')}
                    <span className="ml-2 text-xs font-normal text-surface-500">
                      ({images.length}/20 — min 5)
                    </span>
                  </label>
                  {!imagesValid && (
                    <div className="flex items-center gap-1.5 text-xs text-amber-400">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {5 - images.length} more required
                    </div>
                  )}
                  {imagesValid && (
                    <div className="flex items-center gap-1.5 text-xs text-brand-400">
                      <Check className="w-3.5 h-3.5" />
                      Images ready
                    </div>
                  )}
                </div>

                {/* Dropzone */}
                <div
                  {...getImageRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
                             transition-all duration-200 mb-4
                             ${isImageDragActive
                               ? 'border-brand-500 bg-brand-600/10'
                               : 'border-surface-700 hover:border-brand-600/50 hover:bg-surface-800/50'}`}
                >
                  <input {...getImageInputProps()} />
                  <ImagePlus className="w-10 h-10 text-surface-500 mx-auto mb-3" />
                  <p className="text-surface-300 font-medium mb-1">{t('dragImages')}</p>
                  <p className="text-xs text-surface-500">JPG, PNG, WebP, GIF — max 10MB each</p>
                </div>

                {/* Image preview grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {images.map((img, index) => (
                      <div key={index} className="relative group aspect-square">
                        <div className={`w-full h-full rounded-xl overflow-hidden border-2 transition-all
                                        ${img.isPrimary ? 'border-brand-500' : 'border-surface-700 group-hover:border-surface-500'}`}>
                          {img.uploading ? (
                            <div className="w-full h-full bg-surface-800 flex items-center justify-center">
                              <Loader2 className="w-5 h-5 animate-spin text-brand-400" />
                            </div>
                          ) : (
                            <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                          )}
                        </div>

                        {/* Overlay controls */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100
                                        transition-opacity rounded-xl flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPrimary(index)}
                            title="Set as primary"
                            className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center
                                       hover:bg-brand-500 text-white"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center
                                       hover:bg-red-500 text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {img.isPrimary && (
                          <div className="absolute top-1 left-1 badge-green text-[9px]">PRIMARY</div>
                        )}
                        {img.uploading && (
                          <div className="absolute inset-0 rounded-xl bg-black/40" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product File */}
              <div>
                <label className="label">{t('productFile')}</label>
                <div
                  {...getFileRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
                             transition-all duration-200
                             ${isFileDragActive
                               ? 'border-brand-500 bg-brand-600/10'
                               : productFile
                               ? 'border-brand-600/40 bg-brand-600/5'
                               : 'border-surface-700 hover:border-brand-600/50 hover:bg-surface-800/50'}`}
                >
                  <input {...getFileInputProps()} />

                  {productFile ? (
                    <div className="flex flex-col items-center gap-3">
                      {productFile.uploading ? (
                        <>
                          <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
                          <div className="w-full max-w-xs bg-surface-800 rounded-full h-2">
                            <div
                              className="bg-brand-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${fileUploadProgress}%` }}
                            />
                          </div>
                          <p className="text-sm text-surface-400">Uploading... {fileUploadProgress}%</p>
                        </>
                      ) : (
                        <>
                          <Check className="w-10 h-10 text-brand-400" />
                          <div>
                            <p className="font-medium text-surface-200">{productFile.name}</p>
                            <p className="text-xs text-surface-500 mt-1">
                              {(productFile.size / (1024 * 1024)).toFixed(1)} MB — uploaded ✓
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setProductFile(null); }}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            Remove file
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      <FileArchive className="w-10 h-10 text-surface-500 mx-auto mb-3" />
                      <p className="text-surface-300 font-medium mb-1">{t('dragFile')}</p>
                      <p className="text-xs text-surface-500">ZIP archive — max 500MB</p>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── SETTINGS ── */}
          {activeSection === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 max-w-lg"
            >
              <div>
                <label className="label">Status</label>
                <select {...register('status')} className="input">
                  <option value="active">Active (publicly visible)</option>
                  <option value="draft">Draft (hidden)</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="card p-5 space-y-4">
                <h3 className="font-semibold text-white text-sm">Visibility Options</h3>
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="text-sm text-surface-200">{t('isFeatured')}</p>
                    <p className="text-xs text-surface-500">Show in homepage featured section</p>
                  </div>
                  <input type="checkbox" {...register('isFeatured')} className="w-4 h-4 accent-brand-500" />
                </label>
              </div>
            </motion.div>
          )}

          {/* ── SEO ── */}
          {activeSection === 'seo' && (
            <motion.div
              key="seo"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5 max-w-2xl"
            >
              <div>
                <label className="label">SEO Title</label>
                <input {...register('metaTitle')} className="input" placeholder="Override page title for search engines" />
              </div>
              <div>
                <label className="label">SEO Description</label>
                <textarea
                  {...register('metaDescription')}
                  className="input resize-none"
                  rows={3}
                  placeholder="Brief description for search engines (150-160 characters)"
                  maxLength={160}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit bar */}
        <div className="mt-10 pt-6 border-t border-surface-800 flex flex-col sm:flex-row
                        items-center justify-between gap-4">
          {/* Validation summary */}
          <div className="flex items-center gap-4 text-xs">
            <div className={`flex items-center gap-1 ${imagesValid ? 'text-brand-400' : 'text-surface-500'}`}>
              {imagesValid ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {images.length}/5 images
            </div>
            <div className={`flex items-center gap-1 ${productFile && !productFile.uploading ? 'text-brand-400' : 'text-surface-500'}`}>
              {productFile && !productFile.uploading ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              Server file
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setValue('status', 'draft');
                handleSubmit(onSubmit)();
              }}
              disabled={submitting || !imagesValid}
              className="btn-secondary"
            >
              {t('saveDraft')}
            </button>
            <button
              type="submit"
              disabled={submitting || !imagesValid || images.some((i) => i.uploading)}
              className="btn-primary"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</>
              ) : (
                <><Send className="w-4 h-4" /> {t('publish')}</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
