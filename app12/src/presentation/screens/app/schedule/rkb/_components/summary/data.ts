const DUMMY_SUMMARY = {
  response: {
    rkb: {
      "division": {
        "id": "a0ad72d1-3abe-46fb-9e22-a96677428d48",
        "name": "Divisi Bastadur",
        "area": 100,
        "createdAt": "2021-11-10T22:55:19.192Z",
        "updatedAt": "2022-01-01T00:33:55.189Z",
        "deletedAt": null,
        "organization": {
          "id": "42b637db-dd63-4882-8cd9-a16d7bed76f8",
          "name": "PT. SAG",
          "address": "Kab. Rengas Dengklok",
          "phone": "02186754123",
          "createdAt": "2021-11-10T20:23:49.613Z",
          "updatedAt": "2021-12-31T23:50:31.966Z",
          "deletedAt": null
        }
      },
      "year": "2020",
      "month": "1",
      "totalCostPerKg": 228000,
      "totalCostPerHa": 488000,
      "totalCostPlanning": 717925
    },
    "harvest": [
      {
        "id": "94ef9558-6dea-4d28-a3e8-3b5efd3dc079",
        "subActivity": {
          "id": "41a48f09-8089-4110-995f-e70f5be7790f",
          "accountNumber": "AD001",
          "name": "Angkutan Dalam",
          "description": "-",
          "category": "Panen",
          "createdAt": "2022-01-12T01:57:02.624Z",
          "updatedAt": "2022-01-12T01:57:02.624Z",
          "deletedAt": null
        },
        "uom": {
          "name": "Kilogram"
        },
        "qty": 40,
        "harvestPerKg": 5500,
        "totalCostPerKg": 220000,
        "hkAmmount": 8,
        "rupiahHk": 1000,
        "totalCost": 8000,
        "total": 228000
      }
    ],
    "takeCare": [
      {
        "id": "32e9e834-e5e5-407d-838d-5ee57ad883c1",
        "subActivity": {
          "id": "64647cad-d9d3-4e9b-979a-d3e8d3249d77",
          "accountNumber": "Rp001",
          "name": "Rawat Priringan",
          "description": "-",
          "category": "Rawat",
          "createdAt": "2022-01-12T01:57:53.564Z",
          "updatedAt": "2022-01-12T01:57:53.564Z",
          "deletedAt": null
        },
        "uom": {
          "name": "Ha"
        },
        "qty": 40,
        "takeCarePerHa": 12000,
        "totalCostPerHa": 480000,
        "hkAmmount": 8,
        "rupiahHk": 1000,
        "totalCost": 8000,
        "total": 488000
      }
    ],
    "material": [
      {
        "qty": 11,
        "rawMaterial": {
          "id": "2fea0d0b-c929-495c-b002-bd0832e4c41f",
          "name": "Pupuk HJKM",
          "code": "HJKM-009",
          "location": "Gudang SAG",
          "minStock": 100,
          "isLessThanStock": false,
          "createdAt": "2022-01-04T02:25:06.594Z",
          "updatedAt": "2022-01-04T02:28:58.889Z",
          "deletedAt": null,
          "uom": {
            "id": "ed8aae32-9150-4951-bc6b-2f2180bac971",
            "name": "Kg"
          }
        },
        "price": 175,
        "totalPrice": 1925
      }
    ]
  }
}

export default DUMMY_SUMMARY