import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('newsletter.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    signup_date DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, category)
  );

  CREATE TABLE IF NOT EXISTS newsletters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    sent_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  INSERT OR IGNORE INTO admins (username, password) VALUES ('theinsuranceboss', 'newsletters');
`);

// Seed Newsletters from images
const newslettersCount = db.prepare("SELECT COUNT(*) as count FROM newsletters").get() as { count: number };
if (newslettersCount.count === 0) {
  const seedNewsletters = [
    {
      title: "The one beneficiary mistake that could cost your family",
      category: "life",
      content: `## The Insight
You've done the responsible thing and purchased life insurance. But there's a critical detail that many people overlook – and it can cause serious problems for the very people you're trying to protect: your beneficiary designation.

Your beneficiary is the person who receives your life insurance benefit. It seems simple, but outdated or incorrect beneficiary information is one of the most common issues families face when filing claims. Imagine your family dealing with grief while also discovering they can't access the funds meant to help them.

Life changes constantly. Marriages, divorces, births, deaths – each of these events should trigger a beneficiary review. Yet most people set it once when they buy the policy and never think about it again.

## The Boss Tip
Review your beneficiaries right now by following these steps:

1. Primary beneficiary: Who should receive the benefit first?
2. Contingent beneficiary: Who gets it if the primary can't?
3. Be specific: Use full legal names and relationships
4. Consider percentages: If multiple beneficiaries, specify the split (e.g., "50% to spouse, 25% each to two children")
5. Review annually: Set a reminder to check this every year, and definitely after major life events

Bonus tip: If your beneficiaries are minors, consider setting up a trust to manage the funds until they're adults.

## Call to Action
When was the last time you reviewed your life insurance beneficiaries? Take 5 minutes today to ensure your policy will actually protect the people you intend. Need help reviewing your coverage and beneficiaries? Schedule a free consultation with our team.

[Get Your Free Policy Review](https://theinsuranceboss.com/policy-review/)`,
      created_at: '2026-02-20 10:00:00'
    },
    {
      title: "Why term life insurance might be your best choice",
      category: "life",
      content: `## The Insight
When most people think of life insurance, they imagine complex policies with confusing terms and high premiums. But for many families, the simplest option is often the best: Term Life Insurance.

Term life provides coverage for a specific period – usually 10, 20, or 30 years. It's designed to protect your family during your most vulnerable financial years, like when you have a mortgage or children at home. Because it's "pure" insurance without a savings component, it's significantly more affordable than permanent policies.

## The Boss Tip
Don't overcomplicate your protection. If your goal is maximum coverage for the lowest cost to protect your family's lifestyle, term life is usually the winner.

## Call to Action
Not sure how much coverage you need? Use our free calculator to find your perfect number.

[Calculate My Coverage](https://theinsuranceboss.com/calculator)`,
      created_at: '2026-02-20 11:00:00'
    },
    {
      title: "The truth about your family's safety net",
      category: "life",
      content: `## The Insight
Life insurance isn't just about numbers on a policy – it's about the people you love most. When you choose life insurance, you're not just buying a financial product; you're creating a safety net that ensures your family's dreams don't disappear if you do.

Many people view insurance as a "set it and forget it" expense. But the truth is, your safety net needs to grow as your life does. A policy that worked when you were single might be completely inadequate now that you have a home and a family.

## The Boss Tip
Think of your life insurance as a living document. Every major life milestone – a new job, a new home, a new baby – is a reason to strengthen your safety net.

## Call to Action
Is your current safety net strong enough? Let's do a quick check-up together.

[Schedule a Safety Net Review](https://theinsuranceboss.com/review)`,
      created_at: '2026-02-20 12:00:00'
    },
    {
      title: "Protecting your business from the unexpected",
      category: "business",
      content: `## The Insight
As a business owner, you've poured your heart and soul into your company. But have you protected it from the risks that could take it all away? Commercial insurance isn't just a legal requirement; it's a strategic asset that ensures your business can weather any storm.

From general liability to professional errors and omissions, the right coverage protects your assets, your employees, and your reputation. In today's litigious environment, being underinsured is a risk you simply can't afford to take.

## The Boss Tip
Don't just buy the cheapest policy. Work with an expert to identify the specific risks in your industry and tailor your coverage to match. A small investment in the right protection today can save your business tomorrow.

## Call to Action
Is your business fully protected? Let's conduct a comprehensive risk assessment together.

[Get a Business Risk Assessment](https://theinsuranceboss.com/business-review)`,
      created_at: '2026-02-21 09:00:00'
    },
    {
      title: "Why your auto insurance rate just went up (and what to do)",
      category: "auto",
      content: `## The Insight
Have you noticed your auto insurance premiums creeping up lately? You're not alone. Industry-wide rate increases are affecting millions of drivers, driven by rising repair costs, increased accident frequency, and inflation.

But while you can't control the market, you can control how you respond. Many drivers are overpaying for coverage they don't need or missing out on discounts they've already earned.

## The Boss Tip
Review your policy for "hidden" savings. Increasing your deductible, bundling with home insurance, or simply updating your annual mileage can lead to significant premium reductions without sacrificing protection.

## Call to Action
Stop overpaying for auto insurance. Let us shop the market for you and find the best rate available.

[Compare Auto Rates Now](https://theinsuranceboss.com/auto-quote)`,
      created_at: '2026-02-22 14:00:00'
    }
  ];

  const insertNl = db.prepare("INSERT INTO newsletters (title, content, category, created_at) VALUES (?, ?, ?, ?)");
  for (const nl of seedNewsletters) {
    insertNl.run(nl.title, nl.content, nl.category, nl.created_at);
  }
}


export default db;
