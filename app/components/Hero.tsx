export default function Hero() {
  return (
    <section className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
      <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col lg:flex-row items-center justify-between">

        {/* Left Content */}
        <div className="max-w-xl">
          <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight">
            Shop Smarter <br />
            With <span className="text-black">RoyelCart</span>
          </h1>

          <p className="mt-6 text-lg text-yellow-100">
            Discover the latest Fashion, Electronics, Home Essentials
            and much more at the best prices.
          </p>

          <div className="mt-8 flex gap-4">
            <button className="bg-black text-white px-8 py-4 rounded-xl font-bold hover:bg-gray-800 transition">
              Shop Now
            </button>

            <button className="bg-white text-black px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition">
              Explore
            </button>
          </div>
        </div>

        {/* Right Image */}
        <div className="mt-12 lg:mt-0">
          <img
            src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900"
            alt="Shopping"
            className="w-[500px] rounded-3xl shadow-2xl"
          />
        </div>

      </div>
    </section>
  );
}