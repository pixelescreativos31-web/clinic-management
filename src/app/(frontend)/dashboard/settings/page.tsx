import { regionalOf } from '@/lib/regional'
import { bookingWindowDays } from '@/lib/publicBooking'
import { requireDashboardSession, requireRole } from '@/lib/auth'
import { AppHeader, AppContent } from '@/components/AppHeader'
import { SettingsForm } from '@/components/SettingsForm'
import { appBaseUrl } from '@/lib/email'
import { asProfile } from '@/lib/profiles'
import { orgTypeOf } from '@/lib/specialties'
import {
  DEFAULT_APPOINTMENT_DURATION,
  DEFAULT_CLOSE_TIME,
  DEFAULT_CURRENCY,
  DEFAULT_OPEN_TIME,
  DEFAULT_TIMEZONE,
} from '@/lib/constants'

export default async function SettingsPage() {
  const session = await requireDashboardSession()
  await requireRole(session, ['owner'])
  const t = session.tenant
  const u = session.user

  return (
    <>
      <AppHeader
        title="Configuración"
        subtitle="Datos del consultorio, agenda y su perfil médico"
      />
      <AppContent>
        <SettingsForm
          initial={{
            name: t?.name ?? '',
            phone: t?.phone ?? '',
            address: t?.address ?? '',
            city: t?.city ?? '',
            country: t?.country ?? '',
            appointmentDurationMins:
              t?.settings?.appointmentDurationMins ?? DEFAULT_APPOINTMENT_DURATION,
            openTime: t?.settings?.openTime ?? DEFAULT_OPEN_TIME,
            closeTime: t?.settings?.closeTime ?? DEFAULT_CLOSE_TIME,
            currency: t?.settings?.currency ?? DEFAULT_CURRENCY,
            timezone: t?.settings?.timezone ?? DEFAULT_TIMEZONE,
            ...regionalOf(t),
            taxId: t?.taxId ?? '',
            practiceType: t?.practiceType === 'clinic' ? 'clinic' : 'individual',
            orgType: orgTypeOf(t),
            consultTemplate: asProfile(t?.settings?.consultTemplate),
            programName: t?.settings?.programName ?? '',
            logo: t?.logo ?? '',
            onlineBookingEnabled: t?.settings?.onlineBookingEnabled !== false,
            onlineRequestsEnabled: t?.settings?.onlineRequestsEnabled === true,
            bookingWindowDays: bookingWindowDays(t?.settings?.bookingWindowDays),
          }}
          bookingUrl={t?.slug ? `${appBaseUrl()}/agendar/${t.slug}` : null}
          profile={{
            practitioner: u.practitioner === true,
            specialtyKey: u.specialtyKey ?? '',
            specialty: u.specialty ?? '',
            licenseNumber: u.licenseNumber ?? '',
            consultationFee: u.consultationFee != null ? String(u.consultationFee) : '',
            availableDays: (u.availableDays as string[] | null | undefined) ?? [
              'mon',
              'tue',
              'wed',
              'thu',
              'fri',
            ],
            availableFrom: u.availableFrom ?? DEFAULT_OPEN_TIME,
            availableTo: u.availableTo ?? DEFAULT_CLOSE_TIME,
            services: (u.bookingServices ?? []).map((s) => ({
              name: s.name,
              durationMins: String(s.durationMins),
              price: s.price != null ? String(s.price) : '',
            })),
          }}
        />
      </AppContent>
    </>
  )
}
