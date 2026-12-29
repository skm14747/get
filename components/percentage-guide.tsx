import { PERCENT_EXAMPLES } from "@/lib/percentage";

export function PercentageGuide() {
  return (
    <div className="mt-10 max-w-3xl space-y-8 text-[15px] leading-7">
      <section>
        <h2 className="text-xl font-semibold">What each calculation means: Increase, decrease, and difference</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>What is P% of X? Multiplies X by P, then divides by 100. Fifteen percent of 80 is 12. Formula: (P ÷ 100) × X.</li>
          <li>Y is what percent of X? Divides Y by X, then multiplies by 100. Formula: (Y ÷ X) × 100.</li>
          <li>Y is P% of what? Divides Y by (P ÷ 100) to recover the whole. Twelve is 15% of 80. Formula: Y ÷ (P ÷ 100).</li>
          <li>What is the percentage change from X to Y? (Y − X) ÷ X × 100. Positive means an increase. Negative means a decrease.</li>
          <li>What is the percentage increase from X to Y? Uses that same change formula. If the result is negative, the new number is smaller.</li>
          <li>What is the percentage decrease from X to Y? (X − Y) ÷ X × 100. A price that falls from 100 to 80 is a 20% decrease. If the result is negative, the new number is larger.</li>
          <li>What is the percentage difference between X and Y? Compares two numbers without a direction. It divides the absolute gap by the average of the two absolute values. The difference between 80 and 100 is 22.222222%. That is not the 25% change from 80 to 100, and it is not a percentage-point change. Formula: |X − Y| ÷ ((|X| + |Y|) ÷ 2) × 100.</li>
          <li>Y is the result of a P% increase on what? Divides Y by 1 + P / 100. A final amount of 112 after a 12% increase started at 100.</li>
          <li>Y is the result of a P% discount on what? Divides Y by 1 − P / 100. A final amount of 80 after a 20% discount started at 100. A 100% discount has no original price, because that would divide by zero.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Common use cases</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li><strong>Shopping discounts:</strong> Calculate the final price after a percentage-off sale or verify the discount percentage between original and sale prices.</li>
          <li><strong>Grade calculations:</strong> Determine what percentage score you achieved on a test (e.g. 42 out of 50 = 84%).</li>
          <li><strong>Financial analysis:</strong> Compute year-over-year revenue growth, profit margin percentages, or investment return rates.</li>
          <li><strong>Data analysis:</strong> Calculate percentage change between two data points, or find the percentage difference between competing metrics.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Step-by-step worked percentage examples</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          {PERCENT_EXAMPLES.map((example) => (
            <li key={example.id}>
              <span className="font-medium">{example.label}. </span>
              {example.detail}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Calculation edge cases and mathematical bounds</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Dividing by zero has no percentage. The page says the result is undefined instead of showing an infinite value.</li>
          <li>Negative inputs are allowed. A negative part of a positive whole is a negative percent.</li>
          <li>Use a dot for decimals. A comma is rejected so 1,000 is not read as 1.</li>
          <li>Results are displayed with up to six decimal places. Very large values can fall outside ordinary floating-point numbers and are rejected.</li>
          <li>A percentage-point change is a subtraction of two percentages, such as a rate moving from 5% to 7%, which is 2 percentage points. This page does not call that a 40% change unless you calculate the change from 5 to 7.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Tips &amp; best practices</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Percentage change and percentage difference are not the same thing — change has a direction (from A to B), while difference is symmetric.</li>
          <li>When working backwards from a discounted price to the original, use &ldquo;Y is the result of a P% discount on what?&rdquo; rather than adding the discount percentage to the sale price.</li>
          <li>For compound percentage changes (e.g. two successive 10% increases), calculate each step separately — they are not additive.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Client-side privacy: Calculations stay in your browser</h2>
        <p className="mt-2">
          The numbers stay in this browser. Measurement does not receive them. No financial or personal data is logged or transmitted.
        </p>
      </section>
    </div>
  );
}
