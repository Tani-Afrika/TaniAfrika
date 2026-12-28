import { NewOrderForm } from '@/components/client/NewOrderForm';

export default function NewOrderPage() {
  return (
    <div className="mx-auto max-w-[1500px] space-y-4 sm:space-y-6">
      <div>
        <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-[#006044] sm:block">New delivery request</p>
        <h1 className="font-display text-xl font-extrabold tracking-tight text-[#1F1B17] sm:mt-2 sm:text-3xl lg:text-4xl">
          Book a move
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-[#3F4943] sm:mt-2 sm:text-sm sm:leading-6">
          Add your route, vehicle class, and cargo to receive verified driver bids.
        </p>
      </div>
      <NewOrderForm />
    </div>
  );
}
