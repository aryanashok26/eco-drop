import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  GraduationCap,
  Home,
  ImagePlus,
  Leaf,
  MapPin,
  Package,
  Phone,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { DropletSpinner } from '../components/DropletSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/toastStore';
import { createBooking } from '../services/bookingService';
import {
  EWASTE_CATEGORIES,
  PICKUP_LOCATION_TYPES,
  QUANTITY_OPTIONS,
  TIME_SLOTS,
  type Booking,
  type EWasteCategory,
  type PickupLocationType,
} from '../types/booking';

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  address?: string;
  area?: string;
  categories?: string;
  quantity?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
}

const TODAY_ISO = new Date().toISOString().split('T')[0];

const LOCATION_ICONS: Record<PickupLocationType, typeof Home> = {
  Home,
  Office: Building2,
  College: GraduationCap,
  Other: MapPin,
};

export function BookPickupPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const initialCategory = searchParams.get('category') as EWasteCategory | null;
  const validInitialCategories: EWasteCategory[] =
    initialCategory && EWASTE_CATEGORIES.includes(initialCategory)
      ? [initialCategory]
      : [];

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pickupType, setPickupType] = useState<PickupLocationType>('Home');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [categories, setCategories] = useState<EWasteCategory[]>(validInitialCategories);
  const [quantity, setQuantity] = useState<string>(QUANTITY_OPTIONS[0]);
  const [preferredDate, setPreferredDate] = useState(TODAY_ISO);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [imageName, setImageName] = useState<string | undefined>(undefined);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const toggleCategory = (cat: EWasteCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
    if (errors.categories) {
      setErrors((prev) => ({ ...prev, categories: undefined }));
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Invalid file type', 'Please upload a PNG, JPG, or WebP image.', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast('Image too large', 'Please select an image smaller than 2 MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
        setImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 7) {
      next.phone = 'Please enter a valid contact phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!address.trim() || address.trim().length < 6) {
      next.address = 'Please enter the complete pickup address.';
    }
    if (!area.trim()) {
      next.area = 'Please enter your area or locality.';
    }
    if (categories.length === 0) {
      next.categories = 'Select at least one e-waste category.';
    }
    if (!quantity) {
      next.quantity = 'Please select an approximate quantity.';
    }
    if (!preferredDate) {
      next.preferredDate = 'Please choose a preferred pickup date.';
    }
    if (!preferredTimeSlot) {
      next.preferredTimeSlot = 'Please select a preferred time slot.';
    }

    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast(
        'Please review the form',
        'Some required booking fields need your attention.',
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      // Brief natural feedback delay for droplet animation feel
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      const saved = await createBooking({
        fullName,
        phone,
        email,
        pickupType,
        address,
        area,
        categories,
        quantity,
        preferredDate,
        preferredTimeSlot,
        instructions,
        imageDataUrl,
        imageName,
      });
      setCreatedBooking(saved);
      showToast(
        'Pickup Request Submitted!',
        `Your Booking ID ${saved.id} is saved and awaiting approval.`,
        'success'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      showToast('Submission failed', 'Could not save your booking. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = async () => {
    if (!createdBooking) return;
    try {
      await navigator.clipboard.writeText(createdBooking.id);
      setCopiedId(true);
      showToast('Booking ID copied', createdBooking.id, 'info');
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      showToast('Copy unavailable', 'Please copy the Booking ID manually.', 'info');
    }
  };

  const handleResetForm = () => {
    setCreatedBooking(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setPickupType('Home');
    setAddress('');
    setArea('');
    setCategories([]);
    setQuantity(QUANTITY_OPTIONS[0]);
    setPreferredDate(TODAY_ISO);
    setPreferredTimeSlot(TIME_SLOTS[0]);
    setInstructions('');
    setImageDataUrl(undefined);
    setImageName(undefined);
    setErrors({});
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {createdBooking ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="overflow-hidden rounded-[2rem] border border-[#208B52]/20 bg-white p-6 shadow-xl shadow-[#123D2A]/10 sm:p-10"
          >
            <div className="mx-auto max-w-xl text-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E5F4E8] text-[#208B52]"
              >
                <CheckCircle2 className="h-11 w-11" />
              </motion.div>

              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-semibold text-[#123D2A]">
                <Leaf className="h-3.5 w-3.5 text-[#208B52]" />
                Booking Confirmed in Queue
              </span>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-[#123D2A] sm:text-4xl">
                Pickup Request Received!
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#17251D]/75 sm:text-base">
                Thank you, <span className="font-semibold text-[#123D2A]">{createdBooking.fullName}</span>.
                Save your Booking ID below to track collection progress in real time.
              </p>

              {/* Booking ID Box */}
              <div className="mt-7 rounded-2xl border border-[#208B52]/25 bg-gradient-to-br from-[#F8FBF7] to-[#E5F4E8]/80 p-5">
                <p className="text-xs font-semibold tracking-wider text-[#17251D]/60 uppercase">
                  Your Unique Booking ID
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                  <span className="font-display text-2xl font-extrabold tracking-wide text-[#123D2A] sm:text-3xl">
                    {createdBooking.id}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#123D2A]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#123D2A] transition-colors hover:bg-[#E5F4E8]"
                  >
                    {copiedId ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#208B52]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy ID
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-3 flex justify-center">
                  <StatusBadge status={createdBooking.status} />
                </div>
              </div>

              {/* Summary */}
              <div className="mt-6 grid gap-3 rounded-2xl border border-[#123D2A]/10 bg-[#F8FBF7] p-5 text-left text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs font-medium text-[#17251D]/60">Pickup Schedule</span>
                  <p className="mt-0.5 font-semibold text-[#123D2A]">
                    {createdBooking.preferredDate} • {createdBooking.preferredTimeSlot}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-medium text-[#17251D]/60">Location Type</span>
                  <p className="mt-0.5 font-semibold text-[#123D2A]">
                    {createdBooking.pickupType} ({createdBooking.area})
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs font-medium text-[#17251D]/60">E-Waste Categories</span>
                  <p className="mt-0.5 font-semibold text-[#123D2A]">
                    {createdBooking.categories.join(', ')}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  to={`/track?id=${encodeURIComponent(createdBooking.id)}`}
                  className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#208B52]/25 transition-all hover:-translate-y-0.5"
                >
                  Track My Request
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="inline-flex items-center justify-center rounded-2xl border border-[#123D2A]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#123D2A] transition-colors hover:bg-[#E5F4E8]/60"
                >
                  Book Another Pickup
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div>
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-8 text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-bold tracking-wider text-[#208B52] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Doorstep E-Waste Collection
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
                Schedule Your E-Waste Pickup
              </h1>
              <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#17251D]/70 sm:text-base">
                Fill out your pickup details below. We will generate a unique Booking ID so
                you can track approval, collection, and recycling progress.
              </p>
            </motion.div>

            {submitting ? (
              <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-12 shadow-sm">
                <DropletSpinner label="Generating your Booking ID and saving request..." />
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* SECTION 1: CONTACT DETAILS */}
                <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#123D2A]">
                        1. Contact Information
                      </h2>
                      <p className="text-xs text-[#17251D]/65">
                        Used to coordinate pickup arrival and send booking updates.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="fullName"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        placeholder="e.g. Aryan Verma"
                        className={`w-full rounded-xl border bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.fullName
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#123D2A]/15 focus:border-[#208B52] focus:ring-[#208B52]/20'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Phone Number <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#17251D]/40" />
                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                          }}
                          placeholder="+91 98765 43210"
                          className={`w-full rounded-xl border bg-[#F8FBF7] py-3 pr-4 pl-10 text-sm text-[#17251D] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                            errors.phone
                              ? 'border-rose-400 focus:ring-rose-200'
                              : 'border-[#123D2A]/15 focus:border-[#208B52] focus:ring-[#208B52]/20'
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="you@example.com"
                        className={`w-full rounded-xl border bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.email
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#123D2A]/15 focus:border-[#208B52] focus:ring-[#208B52]/20'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 2: PICKUP LOCATION */}
                <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#123D2A]">
                        2. Pickup Location
                      </h2>
                      <p className="text-xs text-[#17251D]/65">
                        Tell us where our collection fleet should arrive.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="mb-2 block text-sm font-medium text-[#123D2A]">
                        Pickup Location Type <span className="text-rose-600">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {PICKUP_LOCATION_TYPES.map((type) => {
                          const Icon = LOCATION_ICONS[type];
                          const selected = pickupType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setPickupType(type)}
                              className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-3 text-sm font-semibold transition-all ${
                                selected
                                  ? 'border-[#208B52] bg-[#E5F4E8] text-[#123D2A] shadow-sm'
                                  : 'border-[#123D2A]/12 bg-[#F8FBF7] text-[#17251D]/75 hover:border-[#208B52]/40'
                              }`}
                            >
                              <Icon className="h-4 w-4 text-[#208B52]" />
                              {type}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="address"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Complete Address <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        id="address"
                        rows={2}
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (errors.address) setErrors((p) => ({ ...p, address: undefined }));
                        }}
                        placeholder="House / Flat / Campus Building, Street Name, Landmark"
                        className={`w-full rounded-xl border bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.address
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#123D2A]/15 focus:border-[#208B52] focus:ring-[#208B52]/20'
                        }`}
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.address}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="area"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Area / Locality <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="area"
                        type="text"
                        value={area}
                        onChange={(e) => {
                          setArea(e.target.value);
                          if (errors.area) setErrors((p) => ({ ...p, area: undefined }));
                        }}
                        placeholder="e.g. Koramangala, Knowledge Park, Sector 18"
                        className={`w-full rounded-xl border bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                          errors.area
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#123D2A]/15 focus:border-[#208B52] focus:ring-[#208B52]/20'
                        }`}
                      />
                      {errors.area && (
                        <p className="mt-1 text-xs font-medium text-rose-600">{errors.area}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 3: E-WASTE CATEGORIES & QUANTITY */}
                <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#123D2A]">
                        3. E-Waste Items &amp; Photo
                      </h2>
                      <p className="text-xs text-[#17251D]/65">
                        Select all categories included in this pickup.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <span className="mb-2 block text-sm font-medium text-[#123D2A]">
                        E-Waste Categories (Multiple Selection){' '}
                        <span className="text-rose-600">*</span>
                      </span>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {EWASTE_CATEGORIES.map((cat) => {
                          const checked = categories.includes(cat);
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => toggleCategory(cat)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all ${
                                checked
                                  ? 'border-[#208B52] bg-[#E5F4E8] text-[#123D2A] shadow-sm'
                                  : 'border-[#123D2A]/12 bg-[#F8FBF7] text-[#17251D]/80 hover:border-[#208B52]/40'
                              }`}
                            >
                              <span>{cat}</span>
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                  checked
                                    ? 'border-[#208B52] bg-[#208B52] text-white'
                                    : 'border-[#123D2A]/25 bg-white'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.categories && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                          {errors.categories}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="quantity"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Approximate Quantity <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="quantity"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
                      >
                        {QUANTITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Optional Image Upload */}
                    <div>
                      <span className="mb-1.5 block text-sm font-medium text-[#123D2A]">
                        Optional Image Upload
                      </span>
                      {imageDataUrl ? (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#208B52]/25 bg-[#F8FBF7] p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={imageDataUrl}
                              alt="Uploaded e-waste preview"
                              className="h-16 w-16 rounded-xl object-cover border border-[#123D2A]/10"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#123D2A]">
                                {imageName ?? 'Attached Photo'}
                              </p>
                              <p className="text-xs text-[#17251D]/65">
                                Attached for collection team reference
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setImageDataUrl(undefined);
                              setImageName(undefined);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#208B52]/35 bg-[#F8FBF7] px-4 py-6 text-center transition-colors hover:border-[#208B52] hover:bg-[#E5F4E8]/45">
                          <ImagePlus className="h-6 w-6 text-[#208B52]" />
                          <span className="text-sm font-medium text-[#123D2A]">
                            Upload a photo of your e-waste items (optional)
                          </span>
                          <span className="text-xs text-[#17251D]/55">
                            PNG, JPG, or WebP up to 2 MB
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 4: SCHEDULE & NOTES */}
                <div className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5F4E8] text-[#208B52]">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#123D2A]">
                        4. Schedule &amp; Additional Instructions
                      </h2>
                      <p className="text-xs text-[#17251D]/65">
                        Choose your preferred pickup date and time window.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="preferredDate"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Preferred Date <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="preferredDate"
                        type="date"
                        min={TODAY_ISO}
                        value={preferredDate}
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          if (errors.preferredDate)
                            setErrors((p) => ({ ...p, preferredDate: undefined }));
                        }}
                        className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
                      />
                      {errors.preferredDate && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {errors.preferredDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="preferredTimeSlot"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Preferred Time Slot <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <Clock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#17251D]/40" />
                        <select
                          id="preferredTimeSlot"
                          value={preferredTimeSlot}
                          onChange={(e) => setPreferredTimeSlot(e.target.value)}
                          className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] py-3 pr-4 pl-10 text-sm text-[#17251D] transition-colors focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="instructions"
                        className="mb-1.5 block text-sm font-medium text-[#123D2A]"
                      >
                        Additional Instructions (Optional)
                      </label>
                      <textarea
                        id="instructions"
                        rows={3}
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Gate access code, campus department details, packaging notes..."
                        className="w-full rounded-xl border border-[#123D2A]/15 bg-[#F8FBF7] px-4 py-3 text-sm text-[#17251D] transition-colors focus:border-[#208B52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#208B52]/20"
                      />
                    </div>
                  </div>
                </div>

                {/* SUBMIT CTA */}
                <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#208B52]/20 bg-[#E5F4E8]/60 p-6 sm:flex-row">
                  <div className="text-center sm:text-left">
                    <p className="text-sm font-bold text-[#123D2A]">
                      Ready for doorstep collection?
                    </p>
                    <p className="text-xs text-[#17251D]/70">
                      Initial booking status starts at <strong>Pending Approval</strong>.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[#208B52]/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#208B52]/35 sm:w-auto"
                  >
                    Confirm Pickup Request
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
