import { useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"
import Footer from "../components/layout/Footer"
import { Helmet } from "react-helmet-async";
interface DeletionPendingPageProps {
  scheduledAt: string ;
  requestedAt: string ;
  onCancel: () => void
  userId: string
}

function DeletionPendingPage({ scheduledAt, requestedAt, onCancel, userId }: DeletionPendingPageProps) {
  const requestDate  = new Date(requestedAt)
  const deletionDate = new Date(scheduledAt)

  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0
  })

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, new Date(scheduledAt).getTime() - Date.now())
      setTimeLeft({
        days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours:   Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      })
    }
    calc()
    const interval = setInterval(calc, 1000)
    return () => clearInterval(interval)
  }, [scheduledAt, requestedAt])

  const countdownBlocks = [
    { label: "days",    value: String(timeLeft.days).padStart(2, "0") },
    { label: "hours",   value: String(timeLeft.hours).padStart(2, "0") },
    { label: "minutes", value: String(timeLeft.minutes).padStart(2, "0") },
    { label: "seconds", value: String(timeLeft.seconds).padStart(2, "0") },
  ]

  const timeline = [
    { label: "Request submitted",  value: requestDate.toLocaleDateString() },
    { label: "Scheduled deletion", value: deletionDate.toLocaleDateString()  },
    { label: "Grace period",       value: `${timeLeft.days} days remaining`, warn: true },
  ]

  const deletionItems = [
    "All workout history & logged sets",
    "Personal records & milestones",
    "Progress analytics & body metrics",
    "Profile",
    "Account credentials",
  ]

  const handleCancel = async () => {
    const { error } = await supabase
      .from("user_profiles")
      .update({
        deletion_requested_at: null,
        deletion_scheduled_at: null,
      })
      .eq("id", userId)

    if (!error) onCancel()
  }

  return (<>
  {    // every authenticated page 
  }<Helmet>
    <meta name="robots" content="noindex, nofollow" />
  </Helmet>
    <main className="min-h-screen bg-[#0d0f12] px-6 md:pt-12 py-12">
      <div className="max-w-5xl mx-auto md:pt-6">
        <div className="flex flex-col md:flex-row gap-10">

          {/* ── Left column: status + countdown + timeline ── */}
          <div className="flex-1 space-y-8">

            <div>
              <p className="text-xs tracking-widest text-white/30 uppercase mb-3">
                Account status
              </p>
              <h1 className="text-2xl font-medium text-white leading-snug mb-3">
                Your account is scheduled<br />for deletion.
              </h1>
              <p className="text-sm text-white/35 leading-relaxed">
                All your data is still safe and will remain so until{" "}
                <span className="text-white/60">
                  {deletionDate.toLocaleDateString()}
                </span>
                . You can cancel anytime before then.
              </p>
            </div>

            {/* Countdown — w-full stretches container, flex-1 shares space equally */}
            <div className="w-full flex gap-3">
              {countdownBlocks.map((block) => (
                <div
                  key={block.label}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 p-[1px] rounded-xl flex-1"
                >
                  <div className="bg-[#0d0f12] rounded-xl px-3 py-3 text-center">
                    <p className="text-3xl font-medium bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent tabular-nums">
                      {block.value}
                    </p>
                    <p className="text-xs text-white/30 mt-1 tracking-wide">
                      {block.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Timeline table */}
            <div>
              <p className="text-xs tracking-widest text-white/20 uppercase mb-3">
                Timeline
              </p>
              <div className="border border-white/[0.06] rounded-xl overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {timeline.map((row, i) => (
                      <tr
                        key={row.label}
                        className={`
                          hover:bg-white/[0.03] transition-colors cursor-default
                          ${i < timeline.length - 1 ? "border-b border-white/[0.04]" : ""}
                        `}
                      >
                        <td className="py-3 px-4 text-xs text-white/35">
                          {row.label}
                        </td>
                        <td className={`
                          py-3 px-4 text-xs font-medium text-right
                          ${row.warn ? "text-amber-400/80" : ""}
                          ${!row.warn  ? "text-white/60" : ""}
                        `}>
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* ── Right column: actions + what gets removed ── */}
          <div className="md:w-72 space-y-6">

            {/* Cancel */}
            <div className="space-y-3">
              <p className="text-xs tracking-widest text-white/20 uppercase">
                Recovery
              </p>
              <p className="text-xs text-white/30 leading-relaxed">
                Changed your mind? Cancelling restores full access immediately —
                no data will be lost.
              </p>
              <button
                onClick={handleCancel}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
              >
                Keep my account — cancel deletion
              </button>
            </div>

            {/* What gets removed — moved here to balance right column */}
            <div className="space-y-3">
              <p className="text-xs tracking-widest text-white/20 uppercase">
                What gets removed
              </p>
              <div className="border border-white/[0.06] rounded-xl overflow-hidden">
                {deletionItems.map((item, i) => (
                  <div
                    key={item}
                    className={`
                      flex items-center gap-3 px-4 py-3 text-xs text-white/30
                      hover:bg-white/[0.03] transition-colors cursor-default
                      ${i < deletionItems.length - 1 ? "border-b border-white/[0.04]" : ""}
                    `}
                  >
                    <div className="w-1 h-1 rounded-full bg-white/20 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

           

            {/* Sign out */}
            <button
              onClick={() => supabase.auth.signOut()}
              className="w-full py-2 rounded-xl border border-white/[0.06] text-xs text-white/20 hover:text-white/40 hover:border-white/10 transition-colors"
            >
              Sign out
            </button>

          </div>
        </div>
      </div>
    </main>
    <Footer />
    </>
  )
}

export default DeletionPendingPage