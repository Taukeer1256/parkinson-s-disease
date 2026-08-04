import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { User, Calendar, Mail, Phone } from "lucide-react";

interface PatientProps {
  name?: string;
  age?: number;
  gender?: string;
  id?: number | string;
  email?: string;
}

export default function PatientInfoCard({
  name = "John Doe",
  age = 65,
  gender = "Male",
  id = "P-10482",
  email = "j.doe@example.com",
}: PatientProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <User className="w-4 h-4 text-blue-600" />
          Patient Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{name}</h4>
          <span className="text-xs text-slate-400 font-mono">ID: {id}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-3">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Age / Gender</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{age} yrs / {gender}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Contact</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block">{email}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
