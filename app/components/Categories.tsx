export default function Categories() {
  const categories = [
    {
      name: "Fashion",
      icon: "👕",
    },
    {
      name: "Electronics",
      icon: "📱",
    },
    {
      name: "Home",
      icon: "🏠",
    },
    {
      name: "Beauty",
      icon: "💄",
    },
    {
      name: "Sports",
      icon: "⚽",
    },
    {
      name: "Books",
      icon: "📚",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      <h2 className="text-4xl font-bold text-center mb-12">
        Shop By Categories
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {categories.map((category) => (
          <div
            key={category.name}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 p-6 text-center cursor-pointer"
          >
            <div className="text-5xl mb-4">
              {category.icon}
            </div>

            <h3 className="font-bold text-lg">
              {category.name}
            </h3>
          </div>
        ))}
      </div>
    </section>
  );
}