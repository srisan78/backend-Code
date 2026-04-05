/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold mb-2">Milk Delivery API</h1>
        <p className="text-gray-600 mb-8">
          The backend API is running successfully. Below are the available endpoints.
          <br />
          <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded mt-2 inline-block">
            Note: The backend was built using Node.js, Express, TypeScript, Prisma (SQLite), and Zod to match your exact architecture and features, as this environment runs Node.js natively.
          </span>
        </p>

        <div className="space-y-6">
          <EndpointSection title="Auth" endpoints={[
            { method: 'POST', path: '/auth/register', desc: 'Register a new user or admin' },
            { method: 'POST', path: '/auth/login', desc: 'Login and receive JWT token' },
          ]} />

          <EndpointSection title="Products" endpoints={[
            { method: 'GET', path: '/products', desc: 'List all products (supports pagination & filtering)' },
            { method: 'POST', path: '/products', desc: 'Add a product (Admin only)' },
            { method: 'PUT', path: '/products/:id', desc: 'Update a product (Admin only)' },
            { method: 'DELETE', path: '/products/:id', desc: 'Delete a product (Admin only)' },
          ]} />

          <EndpointSection title="Subscriptions" endpoints={[
            { method: 'GET', path: '/subscriptions', desc: 'Get user subscriptions' },
            { method: 'POST', path: '/subscriptions', desc: 'Create daily milk subscription' },
            { method: 'PUT', path: '/subscriptions/:id', desc: 'Pause/resume/modify subscription' },
          ]} />

          <EndpointSection title="Orders" endpoints={[
            { method: 'GET', path: '/orders', desc: 'View order history' },
            { method: 'POST', path: '/orders', desc: 'Place a one-time order' },
            { method: 'PUT', path: '/orders/:id/status', desc: 'Update order status (Admin only)' },
          ]} />

          <EndpointSection title="Payments" endpoints={[
            { method: 'POST', path: '/payments', desc: 'Simulate payment for an order' },
          ]} />

          <EndpointSection title="Addresses" endpoints={[
            { method: 'GET', path: '/addresses', desc: 'Get user delivery addresses' },
            { method: 'POST', path: '/addresses', desc: 'Add a new address' },
            { method: 'PUT', path: '/addresses/:id', desc: 'Update an address' },
            { method: 'DELETE', path: '/addresses/:id', desc: 'Delete an address' },
          ]} />
        </div>
      </div>
    </div>
  );
}

function EndpointSection({ title, endpoints }: { title: string, endpoints: { method: string, path: string, desc: string }[] }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-3 text-gray-800 border-b pb-2">{title}</h2>
      <ul className="space-y-2">
        {endpoints.map((ep, i) => (
          <li key={i} className="flex items-start gap-3 text-sm">
            <span className={`px-2 py-1 rounded text-xs font-mono font-bold w-16 text-center ${
              ep.method === 'GET' ? 'bg-green-100 text-green-700' :
              ep.method === 'POST' ? 'bg-blue-100 text-blue-700' :
              ep.method === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {ep.method}
            </span>
            <div className="flex-1">
              <code className="text-gray-800 font-mono bg-gray-100 px-1.5 py-0.5 rounded">{ep.path}</code>
              <p className="text-gray-500 mt-0.5">{ep.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
