import http from 'node:http';

const PORT = Number(process.env.MOCK_API_PORT || 3101);

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function localDateIso(daysAgo, hour = 10, minute = 0) {
  const now = new Date();
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysAgo,
    hour,
    minute,
    0
  );
  return d.toISOString();
}

function getStatusName(status) {
  switch (status) {
    case 2:
      return 'Ghi nợ';
    case 3:
      return 'Đã thanh toán';
    case 4:
      return 'Đã trả lại';
    default:
      return 'Chờ thanh toán';
  }
}

function createSeedState() {
  const customers = [
    {
      id: 1,
      code: 'CUS-001',
      fullName: 'Alice Smith',
      mobile: '0901111111',
      email: 'alice@example.com',
      address: '123 Main St',
      birthDay: null,
      note: 'VIP customer',
      createdBy: 'admin',
      createdDateTime: localDateIso(0, 9, 30),
      updatedBy: null,
      updatedDateTime: null,
    },
    {
      id: 2,
      code: 'CUS-002',
      fullName: 'Bob Nguyen',
      mobile: '0902222222',
      email: 'bob@example.com',
      address: '456 Le Loi',
      birthDay: null,
      note: null,
      createdBy: 'admin',
      createdDateTime: localDateIso(2, 14, 0),
      updatedBy: null,
      updatedDateTime: null,
    },
    {
      id: 3,
      code: 'CUS-003',
      fullName: 'Charlie Tran',
      mobile: '0903333333',
      email: 'charlie@example.com',
      address: '789 Nguyen Hue',
      birthDay: null,
      note: null,
      createdBy: 'admin',
      createdDateTime: localDateIso(5, 11, 15),
      updatedBy: null,
      updatedDateTime: null,
    },
  ];

  const products = [
    {
      id: 1,
      code: 'P01',
      name: 'Shampoo',
      buyingPrice: 50000,
      price: 100000,
      discountPrice: null,
      quantity: 10,
      description: 'Moisturizing shampoo',
      isActive: true,
    },
    {
      id: 2,
      code: 'P02',
      name: 'Conditioner',
      buyingPrice: 60000,
      price: 120000,
      discountPrice: null,
      quantity: 8,
      description: 'Repair conditioner',
      isActive: true,
    },
  ];

  const services = [
    {
      id: 1,
      code: 'S01',
      name: 'Hair Cut',
      description: 'Standard haircut',
      price: 200000,
      discountPrice: null,
      commission: 10,
      isActive: true,
    },
    {
      id: 2,
      code: 'S02',
      name: 'Hair Coloring',
      description: 'Full hair color',
      price: 500000,
      discountPrice: null,
      commission: 15,
      isActive: true,
    },
  ];

  const employees = [
    {
      id: 1,
      name: 'Staff A',
      userName: 'staffa',
      email: 'staffa@salon.test',
    },
    {
      id: 2,
      name: 'Staff B',
      userName: 'staffb',
      email: 'staffb@salon.test',
    },
  ];

  const orders = [];
  for (let id = 1025; id >= 1001; id--) {
    const is1025 = id === 1025;
    const is1024 = id === 1024;
    const daysAgo = is1025 || is1024 ? 0 : Math.ceil((1024 - id) / 2);
    const hour = is1025 ? 10 : is1024 ? 9 : 11;
    const dateIso = localDateIso(daysAgo, hour, 0);

    let status = 1;
    if (is1025) {
      status = 3;
    } else if (is1024) {
      status = 1;
    } else {
      const cycle = (1024 - id) % 3;
      status = cycle === 0 ? 3 : cycle === 1 ? 2 : 1;
    }

    const customer =
      is1025
        ? customers[0]
        : is1024
          ? customers[1]
          : customers[(1025 - id) % customers.length];

    const orderDetails = is1025
      ? [
          {
            id: 1,
            orderId: id,
            price: 200000,
            quantity: 1,
            discountAmount: 0,
            totalAmount: 200000,
            serviceId: 1,
            serviceName: 'Hair Cut',
            servicePrice: 200000,
            serviceDiscountPrice: null,
            productId: null,
            productName: null,
            productPrice: null,
            productDiscountPrice: null,
            orderDetailEmployees: [
              {
                id: 1,
                userId: 1,
                employeeName: 'Staff A',
                orderDetailId: 1,
                commissionPercentage: 10,
                commissionAmount: 20000,
              },
            ],
          },
          {
            id: 2,
            orderId: id,
            price: 100000,
            quantity: 1,
            discountAmount: 0,
            totalAmount: 100000,
            serviceId: null,
            serviceName: null,
            servicePrice: null,
            serviceDiscountPrice: null,
            productId: 1,
            productName: 'Shampoo',
            productPrice: 100000,
            productDiscountPrice: null,
            orderDetailEmployees: [],
          },
        ]
      : [
          {
            id: id * 10 + 1,
            orderId: id,
            price: 200000,
            quantity: 1,
            discountAmount: 0,
            totalAmount: 200000,
            serviceId: 1,
            serviceName: 'Hair Cut',
            servicePrice: 200000,
            serviceDiscountPrice: null,
            productId: null,
            productName: null,
            productPrice: null,
            productDiscountPrice: null,
            orderDetailEmployees: [],
          },
        ];

    const amount = is1025 ? 300000 : 200000;
    const paymentAmount = status === 2 ? 50000 : amount;
    const remainingAmount = Math.max(0, amount - paymentAmount);

    orders.push({
      id,
      code: `ORD-${id}`,
      description: '',
      orderDate: dateIso,
      customerId: customer.id,
      customerName: customer.fullName,
      customerMobile: customer.mobile,
      customerEmail: customer.email,
      amount,
      paymentAmount,
      remainingAmount,
      status,
      statusName: getStatusName(status),
      isPayment: paymentAmount > 0,
      isBanking: false,
      discountAmount: 0,
      vat: 0,
      totalCommissionAmount: is1025 ? 20000 : 0,
      createdBy: 'admin',
      createdDateTime: dateIso,
      updatedBy: null,
      updatedDateTime: null,
      orderDetails,
    });
  }

  return {
    customers,
    products,
    services,
    employees,
    orders,
    nextOrderId: 1026,
    nextDetailId: 20000,
    scenarios: {
      ordersCursor: 'default',
    },
  };
}

let state = createSeedState();

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const { pathname, searchParams } = url;
  const method = req.method || 'GET';

  try {
    if (method === 'GET' && pathname === '/__health') {
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && pathname === '/__reset') {
      state = createSeedState();
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && pathname === '/__scenario') {
      const body = await readJsonBody(req);
      state.scenarios = { ...state.scenarios, ...body };
      return sendJson(res, 200, { ok: true, scenarios: state.scenarios });
    }

    if (method === 'GET' && pathname === '/api/Orders/cursor') {
      if (state.scenarios.ordersCursor === 'error') {
        return sendJson(res, 500, { message: 'Simulated API error' });
      }
      if (state.scenarios.ordersCursor === 'empty') {
        return sendJson(res, 200, {
          items: [],
          paging: {
            before: null,
            after: null,
            hasNext: false,
            hasPrevious: false,
          },
        });
      }

      const startDate = searchParams.get('StartDate');
      const endDate = searchParams.get('EndDate');
      const statusParam = searchParams.get('Status');
      const pageSize = Math.max(
        1,
        Number(searchParams.get('PageSize') || '20')
      );
      const afterParam = searchParams.get('After');
      const beforeParam = searchParams.get('Before');

      let filtered = state.orders;

      if (startDate || endDate) {
        filtered = filtered.filter((order) => {
          const orderDay = toLocalDateString(new Date(order.orderDate));
          if (startDate && orderDay < startDate) return false;
          if (endDate && orderDay > endDate) return false;
          return true;
        });
      }

      if (statusParam !== null && statusParam !== '') {
        const statusNum = Number(statusParam);
        filtered = filtered.filter((order) => order.status === statusNum);
      }

      let startIndex = 0;
      let endIndex = pageSize;

      if (beforeParam !== null && beforeParam !== '') {
        endIndex = Math.max(0, Number(beforeParam));
        startIndex = Math.max(0, endIndex - pageSize);
      } else if (afterParam !== null && afterParam !== '') {
        startIndex = Math.max(0, Number(afterParam));
        endIndex = startIndex + pageSize;
      }

      const items = filtered.slice(startIndex, endIndex);
      const hasPrevious = startIndex > 0;
      const hasNext = endIndex < filtered.length;

      return sendJson(res, 200, {
        items,
        paging: {
          before: hasPrevious ? String(startIndex) : null,
          after: hasNext ? String(endIndex) : null,
          hasNext,
          hasPrevious,
        },
      });
    }

    const orderIdMatch = pathname.match(/^\/api\/Orders\/(\d+)$/);
    if (orderIdMatch) {
      const id = Number(orderIdMatch[1]);
      const orderIndex = state.orders.findIndex((o) => o.id === id);

      if (method === 'GET') {
        if (orderIndex === -1) {
          return sendJson(res, 404, { message: 'Order not found' });
        }
        return sendJson(res, 200, state.orders[orderIndex]);
      }

      if (method === 'PUT') {
        if (orderIndex === -1) {
          return sendJson(res, 404, { message: 'Order not found' });
        }
        const body = await readJsonBody(req);
        const existing = state.orders[orderIndex];
        const nextStatus = body.status ?? existing.status;
        const nextDetails = Array.isArray(body.orderDetails)
          ? body.orderDetails.map((d) => ({
              ...d,
              id: d.id ?? state.nextDetailId++,
              orderId: id,
            }))
          : existing.orderDetails;

        const updated = {
          ...existing,
          ...body,
          id,
          code: existing.code,
          status: nextStatus,
          statusName: getStatusName(nextStatus),
          orderDetails: nextDetails,
          updatedBy: 'admin',
          updatedDateTime: new Date().toISOString(),
        };
        state.orders[orderIndex] = updated;
        return sendJson(res, 200, updated);
      }
    }

    if (method === 'POST' && pathname === '/api/Orders') {
      const body = await readJsonBody(req);
      const id = state.nextOrderId++;
      const nowIso = new Date().toISOString();
      const status = body.status ?? 1;
      const details = Array.isArray(body.orderDetails)
        ? body.orderDetails.map((d) => ({
            ...d,
            id: state.nextDetailId++,
            orderId: id,
          }))
        : [];

      const created = {
        id,
        code: `ORD-${id}`,
        description: body.description || '',
        orderDate: body.orderDate || nowIso,
        customerId: body.customerId ?? null,
        customerName: body.customerName ?? null,
        customerMobile: body.customerMobile ?? null,
        customerEmail: body.customerEmail ?? null,
        amount: body.amount ?? 0,
        paymentAmount: body.paymentAmount ?? 0,
        remainingAmount: body.remainingAmount ?? 0,
        status,
        statusName: getStatusName(status),
        isPayment: Boolean(body.isPayment),
        isBanking: Boolean(body.isBanking),
        discountAmount: body.discountAmount ?? 0,
        vat: body.vat ?? 0,
        totalCommissionAmount: 0,
        createdBy: 'admin',
        createdDateTime: nowIso,
        updatedBy: null,
        updatedDateTime: null,
        orderDetails: details,
      };

      state.orders.unshift(created);
      return sendJson(res, 201, created);
    }

    if (method === 'GET' && pathname === '/api/Customers/cursor') {
      const searchText = (searchParams.get('SearchText') || '')
        .trim()
        .toLowerCase();
      const pageSize = Math.max(
        1,
        Number(searchParams.get('PageSize') || '20')
      );

      let filtered = state.customers;
      if (searchText) {
        filtered = filtered.filter(
          (c) =>
            c.fullName.toLowerCase().includes(searchText) ||
            c.mobile.toLowerCase().includes(searchText)
        );
      }

      const items = filtered.slice(0, pageSize);
      return sendJson(res, 200, {
        items,
        paging: {
          before: null,
          after: null,
          hasNext: filtered.length > pageSize,
          hasPrevious: false,
        },
      });
    }

    if (method === 'GET' && pathname === '/api/Products') {
      return sendJson(res, 200, state.products);
    }

    if (method === 'GET' && pathname === '/api/Services') {
      return sendJson(res, 200, state.services);
    }

    if (method === 'GET' && pathname === '/api/Users/employees') {
      return sendJson(res, 200, state.employees);
    }

    return sendJson(res, 404, { message: `Unhandled route: ${method} ${pathname}` });
  } catch (error) {
    console.error('Mock API error:', error);
    return sendJson(res, 500, { message: 'Internal mock server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock API server listening on http://127.0.0.1:${PORT}`);
});
