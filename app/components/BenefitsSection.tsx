import {
    Globe,
    ShieldCheck,
    Smartphone,
    Zap,
} from "lucide-react";

export default function BenefitsSection() {
    return (
        <section className="bg-slate-50 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
            <div className="mx-auto max-w-7xl">

                <div className="mx-auto max-w-3xl text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
                        Built for modern businesses
                    </p>

                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                        Simple tools. Real business value.
                    </h2>

                    <p className="mt-5 text-base leading-8 text-slate-600">
                        ShopProfile is designed to make your digital presence easier to
                        create, share and manage.
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4">

                    <BenefitCard
                        icon={<Zap />}
                        title="Fast"
                        description="Create your digital profile without complicated setup."
                    />

                    <BenefitCard
                        icon={<Smartphone />}
                        title="Mobile First"
                        description="Your profile looks great on phones, tablets and desktops."
                    />

                    <BenefitCard
                        icon={<ShieldCheck />}
                        title="Professional"
                        description="Present your business with a clean and trustworthy profile."
                    />

                    <BenefitCard
                        icon={<Globe />}
                        title="Share Anywhere"
                        description="One link and QR code can be shared across your channels."
                    />

                </div>
            </div>
        </section>
    );
}

function BenefitCard({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:-translate-y-1 hover:shadow-lg sm:rounded-3xl sm:p-6">

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-11 sm:w-11">
                <div className="h-4 w-4 sm:h-5 sm:w-5">
                    {icon}
                </div>
            </div>

            <h3 className="mt-3 text-sm font-bold text-slate-900 sm:mt-5 sm:text-base">
                {title}
            </h3>

            <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:mt-2 sm:text-sm sm:leading-6">
                {description}
            </p>

        </div>
    );
}
