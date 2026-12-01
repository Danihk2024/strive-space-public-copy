// src/components/features/subscription/FeatureComparison.tsx

import { CircleCheck, X } from "lucide-react";
import { GradientGem } from "../../ui/GradientGem";

export function FeatureComparison() {
  return (
    <div className="max-w-7xl mx-auto bg-white rounded-lg p-6 ">
      <div className="overflow-x-auto">

    <table className="w-full text-center border-separate border-spacing-y-2">
      <thead>
        <tr>
          <th className="border-b border-blue-600">Feature</th>
          <th className="border-b border-blue-600">Free</th>
          <th className="border-b border-blue-600">Pro (Monthly/Yearly)</th>
          <th className="border-b border-blue-600">
  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
    <GradientGem />
    Diamond (Monthly/Yearly)
  </span>
</th>

        </tr>
      </thead>
      <tbody className="divide-y divide-blue-200 ">
        <tr className="hover:bg-blue-100">
          <td className="py-2">Workout Tracking Limit</td>
          <td className="py-2">12/month</td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> 18/month</td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> Unlimited</td>
        </tr>
        <tr className="hover:bg-blue-100">
          <td className="py-2">Analytics History</td>
          <td className="py-2">1 month</td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> 12 months</td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> Unlimited</td>
        </tr>
        <tr className="hover:bg-blue-100">
          <td className="py-2">Weekly Filters</td>
          <td className="py-2"><X className="inline-block text-red-600"/></td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/></td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/></td>
        </tr>
        <tr className="hover:bg-blue-100">
          <td>Workout Templates</td>
          <td className="py-2"><X className="inline-block text-red-600"/></td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> </td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/> </td>
        </tr>
        <tr className="hover:bg-blue-100">
          <td className="py-2">Quick Stats</td>
          <td className="py-2"><X className="inline-block text-red-600"/></td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/></td>
          <td className="py-2"><CircleCheck className="inline-block text-green-600"/></td>
        </tr>
        <tr className="hover:bg-blue-100 ">
          <td className="py-2">Price</td>
          <td className="py-2">Free</td>
          <td className="py-2">
            $<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">5.99</span>/mo 
            <br/>or $<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">65.99</span>/yr (<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">8</span>% off)</td>
          <td className="py-2">
            $<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">12.99</span>/mo 
            <br/>or $<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">119.99</span>/yr (<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">23</span>% off)</td>
        </tr>
      </tbody>
    </table>
          </div>

    </div>
  );
}
