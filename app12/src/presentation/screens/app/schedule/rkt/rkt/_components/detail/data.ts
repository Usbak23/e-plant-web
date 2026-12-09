// eslint-disable-next-line import/no-anonymous-default-export
export default {
  "id": "4fc398aa-977b-4fde-9e4c-91d8ed7004e5",
  "year": "2021",
  "physicalPlanVolume": 2000,
  "status": "draft",
  "subActivity": {
    "id": "4fc398aa-977b-4fde-9e4c-91d8ed7004e5",
    "accountNumber": "SA-00002",
    "name": "Angkut Buah ",
    "description": "Pengangkutan buah dari TPH ke Timbang Kebun",
    "category": "Transportasi",
    "createdAt": "2021-11-03T00:35:09.157Z",
    "updatedAt": "2021-11-03T00:35:09.157Z",
    "deletedAt": null
  },
  "division": {
    "id": "c1ddd110-7d4b-42da-889a-c64cc36157ed",
    "name": "Back End",
    "area": 2,
    "createdAt": "2021-10-11T01:50:17.166Z",
    "updatedAt": "2021-10-11T01:50:17.166Z",
    "deletedAt": null,
    "organization": {
      "id": "4d1c2c15-520b-43e6-8445-6fb3ec3f35b4",
      "name": "PT. Aksara Integrasi",
      "address": "JL Sunter Agung Podomoro Blok N2, No. 9 - 10, Sunter, RT.10/RW.11, Sunter Jaya, Tj. Priok, Kota Jakarta Utara, Daerah Khusus Ibukota Jakarta 14350",
      "phone": "081290009191",
      "createdAt": "2021-10-11T01:49:23.937Z",
      "updatedAt": "2021-11-03T02:16:22.938Z",
      "deletedAt": null
    }
  },
  "rkhActivities": {
    "physicalVolume": [
      {
        "qty": 2,
        "rotation": 2,
        "physicalVolume": 2000,
        "dataEveryMonth": [
          {
            "month": 1,
            "totalHa": 10,
            "qty": 500
          },
          {
            "month": 2,
            "totalHa": 10,
            "qty": 500
          }
        ],
        "block": {
          "id": "bd4eaaed-df78-480b-baee-fc8383d296ff",
          "code": "Blok A1",
          "blockArea": 50,
          "totalTree": 100,
          "plantingYear": [
            "2021"
          ],
          "harvestChapel": 6,
          "numberOfLine": 100,
          "varieties": [
            "Topaz"
          ],
          "createdAt": "2021-10-18T21:55:48.086Z",
          "updatedAt": "2021-10-26T19:42:06.241Z",
          "deletedAt": null
        }
      }
    ],
    "worker": [
      {
        "qty": 2,
        "rotation": 2,
        "dataEveryMonth": [
          {
            "month": 1,
            "qty": 500,
            "totalHk": 1000
          },
          {
            "month": 2,
            "qty": 500,
            "totalHk": 1000
          }
        ],
        "block": {
          "id": "bd4eaaed-df78-480b-baee-fc8383d296ff",
          "code": "Blok A1",
          "blockArea": 50,
          "totalTree": 100,
          "plantingYear": [
            "2021"
          ],
          "harvestChapel": 6,
          "numberOfLine": 100,
          "varieties": [
            "Topaz"
          ],
          "createdAt": "2021-10-18T21:55:48.086Z",
          "updatedAt": "2021-10-26T19:42:06.241Z",
          "deletedAt": null
        }
      }
    ],
    "material": [
      {
        "rawMaterialId": "bd4eaaed-df78-480b-baee-fc8383d296ff",
        "materialName": "Pupuk HCL",
        "dataMaterial": [
          {
            "qty": 2,
            "rotation": 2,
            "totalMaterial": 4000,
            "dataEveryMonth": [
              {
                "month": 1,
                "qty": 2000
              },
              {
                "month": 2,
                "qty": 2000
              }
            ],
            "block": {
              "id": "bd4eaaed-df78-480b-baee-fc8383d296ff",
              "code": "Blok A1",
              "blockArea": 50,
              "totalTree": 100,
              "plantingYear": [
                "2021"
              ],
              "harvestChapel": 6,
              "numberOfLine": 100,
              "varieties": [
                "Topaz"
              ],
              "createdAt": "2021-10-18T21:55:48.086Z",
              "updatedAt": "2021-10-26T19:42:06.241Z",
              "deletedAt": null
            }
          }
        ]
      }
    ]
  },
  "user": {
    "id": "c75e5d23-8485-41bc-b126-28fdadba361f",
    "nip": "10029380",
    "email": "john.doe@eplant.id",
    "password": "$2a$10$S.Rz0W92rRyz8s9o2ZYDMOhCOCREd214kqwCSc4adC.XDPHG26jjC",
    "passwordGenerate": null,
    "name": "John doe",
    "address": "Jakarta Utara",
    "phoneNumber": "00289377663",
    "gender": "P",
    "organization": null,
    "approver": "463da657-795c-4115-b589-1986f8a39d7e",
    "token": null,
    "tokenExpired": null,
    "isApproved": true,
    "isActive": true,
    "registerDate": "2021-10-07T09:27:53.300Z",
    "isEmailConfirm": true,
    "deletedAt": null,
    "role": {
      "id": "1c445fb6-b35a-4c4d-83e0-c06f8a956ebb",
      "name": "Mandor Panen",
      "roleCategory": "Rawat",
      "createdAt": "2021-10-07T09:27:53.170Z",
      "updatedAt": "2021-10-07T09:27:53.170Z"
    }
  }
}