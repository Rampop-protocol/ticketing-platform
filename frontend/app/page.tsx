import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Features } from './components/Features'
import { HowItWorks } from './components/HowItWorks'
import { FeaturedEvents } from './components/FeaturedEvents'
import { MyTickets } from './components/MyTickets'
import { CreateEvent } from './components/CreateEvent'
import { NetworkStatus } from './components/NetworkStatus'
import { RPCStatus } from './components/RPCStatus'
import { Footer } from './components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-black">
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <FeaturedEvents />
      <MyTickets />
      <section id="create-event" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Create Your Event
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Organize and sell tickets for your event on the blockchain
            </p>
          </div>
          <CreateEvent />
        </div>
      </section>
      <Footer />
      <NetworkStatus />
      <RPCStatus />
    </div>
  );
}
