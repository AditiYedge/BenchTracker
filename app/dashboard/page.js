import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import styles from "./dashboard.module.css";
import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";

async function getDashboardData() {
  await connectDB();

  const [totalEmployees, onBench, reserved, allocated] = await Promise.all([
    Employee.countDocuments({}),
    Employee.countDocuments({ status: "BENCH" }),
    Employee.countDocuments({ status: "RESERVED" }),
    Employee.countDocuments({ status: "ALLOCATED" }),
  ]);

  return {
    totalEmployees,
    onBench,
    reserved,
    allocated,

    // Bench breakdown
    available: onBench,
    interviewScheduled: 0,
    reservedByClient: 0,

    interviews: [],
    activities: [],
    trend: [],
  };
}
/* ------------------------------------------------------------------ */

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const icons = {
  employees: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.5 2.5 3.5 5.5" />
    </>
  ),
  bench: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  reserved: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" />,
  allocated: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </>
  ),
  chart: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />,
  activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
};

function Icon({ name }) {
  return <svg {...svgProps}>{icons[name]}</svg>;
}

function Empty({ icon, title, text }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>
        <Icon name={icon} />
      </div>
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  );
}

function initials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Donut({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const r = 62;
  const c = 2 * Math.PI * r;

  // when there is no data, show a single grey ring
  const slices =
    total === 0 ? [{ label: "None", value: 1, color: "#e6ede8" }] : data;
  const sliceTotal = slices.reduce((sum, d) => sum + d.value, 0);

  // start position of each slice, calculated without changing any variable
  const starts = slices.map((_, i) =>
    slices.slice(0, i).reduce((sum, d) => sum + (d.value / sliceTotal) * c, 0),
  );

  return (
    <svg
      viewBox="0 0 160 160"
      className={styles.donut}
      role="img"
      aria-label="Bench breakdown"
    >
      <g transform="rotate(-90 80 80)">
        {slices.map((d, i) => {
          const len = (d.value / sliceTotal) * c;
          return (
            <circle
              key={d.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth="22"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-starts[i]}
            />
          );
        })}
      </g>
      <text x="80" y="78" textAnchor="middle" className={styles.donutValue}>
        {total}
      </text>
      <text x="80" y="97" textAnchor="middle" className={styles.donutLabel}>
        On Bench
      </text>
    </svg>
  );
}

function TrendChart({ data }) {
  if (data.length < 2) {
    return (
      <Empty
        icon="chart"
        title="No data yet"
        text="Allocation trends will appear here."
      />
    );
  }
  const W = 520;
  const H = 210;
  const pad = { l: 34, r: 28, t: 12, b: 28 };
  const max = 40;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (i) => pad.l + (i / (data.length - 1)) * iw;
  const y = (v) => pad.t + ih - (v / max) * ih;
  const line = data
    .map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d.value)}`)
    .join(" ");
  const area = `${line} L${x(data.length - 1)} ${pad.t + ih} L${x(0)} ${pad.t + ih} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={styles.trend}
      role="img"
      aria-label="Allocation trend"
    >
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22a35a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#22a35a" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 10, 20, 30, 40].map((t) => (
        <g key={t}>
          <line
            x1={pad.l}
            x2={W - pad.r}
            y1={y(t)}
            y2={y(t)}
            stroke="#e8eeea"
            strokeDasharray={t ? "3 4" : "0"}
          />
          <text
            x={pad.l - 10}
            y={y(t) + 4}
            textAnchor="end"
            className={styles.axis}
          >
            {t}
          </text>
        </g>
      ))}
      <path d={area} fill="url(#trendFill)" />
      <path
        d={line}
        fill="none"
        stroke="#1f8a50"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {data.map((d, i) => (
        <g key={d.label}>
          <circle
            cx={x(i)}
            cy={y(d.value)}
            r="4"
            fill="#1f8a50"
            stroke="#fff"
            strokeWidth="2"
          />
          <text x={x(i)} y={H - 8} textAnchor="middle" className={styles.axis}>
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default async function DashboardPage() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const data = await getDashboardData();

  const statistics = [
    {
      title: "Total Employees",
      value: data.totalEmployees,
      icon: "employees",
      color: "blue",
    },
    { title: "On Bench", value: data.onBench, icon: "bench", color: "orange" },
    {
      title: "Reserved",
      value: data.reserved,
      icon: "reserved",
      color: "purple",
    },
    {
      title: "Allocated",
      value: data.allocated,
      icon: "allocated",
      color: "green",
    },
  ];

  const benchBreakdown = [
    { label: "Available", value: data.available, color: "#14532d" },
    {
      label: "Interview Scheduled",
      value: data.interviewScheduled,
      color: "#22a35a",
    },
    {
      label: "Reserved by Client",
      value: data.reservedByClient,
      color: "#9bdc6b",
    },
  ];

  const { interviews, activities, trend } = data;
  const benchTotal = benchBreakdown.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className={styles.dashboard}>
      <div className={styles.welcomeSection}>
        <div>
          <h2>Welcome back, {admin.name}!</h2>
          <p>Here&apos;s what&apos;s happening with your workforce today.</p>
        </div>

        <div className={styles.date}>
          <Icon name="calendar" />
          <span>{today}</span>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className={styles.statsGrid}>
        {statistics.map((item) => (
          <div className={styles.statCard} key={item.title}>
            <div className={`${styles.statIcon} ${styles[item.color]}`}>
              <Icon name={item.icon} />
            </div>

            <div className={styles.statBody}>
              <h3>{item.value}</h3>
              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ROW 1 */}
      <div className={styles.sectionGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3>
              <span className={styles.panelIcon}>
                <Icon name="chart" />
              </span>
              Bench Overview
            </h3>
            <a href="/bench" className={styles.link}>
              View Details <Icon name="arrow" />
            </a>
          </div>

          <div className={styles.benchBody}>
            <Donut data={benchBreakdown} />

            <ul className={styles.legend}>
              {benchBreakdown.map((d) => (
                <li key={d.label}>
                  <span
                    className={styles.dot}
                    style={{ background: d.color }}
                  />
                  <span className={styles.legendLabel}>{d.label}</span>
                  <strong>{d.value}</strong>
                  <em>
                    ({benchTotal ? Math.round((d.value / benchTotal) * 100) : 0}
                    %)
                  </em>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3>
              <span className={styles.panelIcon}>
                <Icon name="calendar" />
              </span>
              Upcoming Interviews
            </h3>
            <a href="/interviews" className={styles.link}>
              View All <Icon name="arrow" />
            </a>
          </div>

          {interviews.length === 0 ? (
            <Empty
              icon="calendar"
              title="No upcoming interviews"
              text="Scheduled interviews will appear here."
            />
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Client</th>
                    <th>Round</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map((row) => (
                    <tr key={row.employee + row.date}>
                      <td className={styles.strong}>{row.employee}</td>
                      <td>{row.client}</td>
                      <td>{row.round}</td>
                      <td>{row.date}</td>
                      <td>
                        <span
                          className={`${styles.pill} ${styles[row.status.toLowerCase()]}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* ROW 2 */}
      <div className={styles.sectionGrid}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3>
              <span className={styles.panelIcon}>
                <Icon name="activity" />
              </span>
              Recent Activity
            </h3>
            <a href="/interview-history" className={styles.link}>
              View All <Icon name="arrow" />
            </a>
          </div>

          {activities.length === 0 ? (
            <Empty
              icon="activity"
              title="No recent activity"
              text="Employee and interview updates will appear here."
            />
          ) : (
            <ul className={styles.activityList}>
              {activities.map((a) => (
                <li key={a.name + a.date}>
                  <span className={styles.avatar}>{initials(a.name)}</span>
                  <div>
                    <strong>{a.name}</strong>
                    <p>{a.text}</p>
                  </div>
                  <time>{a.date}</time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h3>
              <span className={styles.panelIcon}>
                <Icon name="chart" />
              </span>
              Allocation Statistics
            </h3>
          </div>

          <TrendChart data={trend} />
        </section>
      </div>
    </div>
  );
}
