import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import food from "../assets/food.png";
import Footer from "./footer";
import { supabase } from "./../lib/supabaseClient";

export default function ShowALLKinkKin() {
  const [kinkins, setKinkins] = useState([]); // สร้าง state เก็บข้อมูลการกิน

  useEffect(() => {
    const fetchKinkins = async () => {
      try {
        const { data, error } = await supabase
          .from("Kinkin_tb") // ชื่อ table ต้องตรงกับ Supabase
          .select("*")
          .order("created_at", { ascending: false }); // ชื่อ field ถูกต้องแล้ว

        if (error) throw error;
        setKinkins(data || []);
      } catch (ex) {
        alert("เกิดข้อผิดพลาดในการดึงข้อมูลการกิน กรุณาลองอีกครั้ง");
        console.error("Error fetching kinkins:", ex);
      }
    };
    fetchKinkins();
  }, []); // [] ทำให้ useEffect ทำงานแค่ครั้งเดียวเมื่อ Component ถูก mount

  return (
    <div>
      <div className="w-10/12 mx-auto border-gray-300 p-6 shadow-md mt-20 rounded-lg">
        <h1 className="text-2xl font-bold text-center text-blue-700">
          Kinkun APP (Supabase)
        </h1>
        <h1 className="text-2xl font-bold text-center text-blue-700">
          ข้อมูลบันทึกการกิน
        </h1>
        <img src={food} alt="กินกัน" className="block mx-auto w-20 mt-5" />

        {/* ปุ่มเพิ่มข้อมูลการกิน */}
        <div className="my-8 flex justify-end">
          <Link
            to="/addkinkun"
            className="bg-blue-700 p-3 rounded text-white hover:bg-blue-800 mt-5 inline-block"
          >
            เพิ่มข้อมูลการกิน
          </Link>
        </div>

        {/* ตารางแสดงข้อมูล */}
        <table className="w-full border border-gray-700 text-sm">
          <thead>
            <tr className="bg-gray-300">
              <th className="border border-gray-700 p-2">รูป</th>
              <th className="border border-gray-700 p-2">กินอะไร</th>
              <th className="border border-gray-700 p-2">กินที่ไหน</th>
              <th className="border border-gray-700 p-2">กินไปเท่าไหร่</th>
              <th className="border border-gray-700 p-2">วันไหน</th>
              <th className="border border-gray-700 p-2">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {kinkins.map((kinkin) => (
              <tr key={kinkin.id}>
                <td className="border border-gray-700 p-2 text-center">
                  {
                    kinkin.food_image_url == "" || kinkin.food_image_url == null
                      ? "-"
                      : (
                        <img
                          src={kinkin.food_image_url}
                          alt="รูปอาหาร"
                          className="w-20 mx-auto"
                        />
                      )
                  }
                </td>
                <td className="border border-gray-700 p-2">
                  {kinkin.food_name}
                </td>
                <td className="border border-gray-700 p-2">
                  {kinkin.food_where}
                </td>
                <td className="border border-gray-700 p-2">
                  {kinkin.food_pay}
                </td>
                <td className="border border-gray-700 p-2">
                  {kinkin.created_at
                    ? new Date(kinkin.created_at).toLocaleDateString("th-TH")
                    : ""}
                </td>
                <td className="border border-gray-700 p-2">แก้ไข | ลบ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Footer />
    </div>
  );
}
