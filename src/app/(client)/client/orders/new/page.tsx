import { NewOrderForm } from '@/components/client/NewOrderForm';

export default function NewOrderPage() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">New delivery request</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#1F1B17] sm:text-4xl">
          Book a move
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#3F4943]">
          Set your pickup and drop-off route, pick a vehicle class, and describe your load so verified drivers can send competitive bids.
        </p>
      </div>
      <NewOrderForm />
    </div>
  );
}
