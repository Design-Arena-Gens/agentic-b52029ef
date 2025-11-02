export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/trends" className="p-4 border rounded-lg hover:bg-gray-50">
          <div className="font-medium">Trending Discovery</div>
          <div className="text-sm text-gray-600">Find topics and hashtags</div>
        </a>
        <a href="/composer" className="p-4 border rounded-lg hover:bg-gray-50">
          <div className="font-medium">AI Composer</div>
          <div className="text-sm text-gray-600">Generate posts and images</div>
        </a>
        <a href="/scheduler" className="p-4 border rounded-lg hover:bg-gray-50">
          <div className="font-medium">Scheduler</div>
          <div className="text-sm text-gray-600">Approve and auto-post queue</div>
        </a>
      </div>
      <div className="p-4 border rounded-lg">
        <div className="font-medium mb-2">Quick Start</div>
        <ol className="list-decimal ml-6 space-y-1 text-sm text-gray-700">
          <li>Open Settings and add your API keys/tokens</li>
          <li>Discover Trends, then send to Composer</li>
          <li>Generate text + image, add to Scheduler</li>
          <li>Enable auto-posting to your connected channels</li>
        </ol>
      </div>
    </div>
  )
}
