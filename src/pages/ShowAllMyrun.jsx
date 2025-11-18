import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRunning } from "react-icons/fa";
import Footer from "./footer";
import { supabase } from "../lib/supabaseClient";
import Swal from "sweetalert2";

export default function ShowAllMyRun() {
  const [runs, setRuns] = useState([]);
  const [search, setSearch] = useState(""); 

  useEffect(() => {
    const fetchRuns = async () => {
      try {
        const { data, error } = await supabase
          .from("myrun_tb")
          .select("*")
          .order("run_date", { ascending: false }); 

        if (error) throw error;
        setRuns(data || []);
      } catch (ex) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text:
            "เกิดข้อผิดพลาดในการดึงข้อมูลการวิ่ง กรุณาลองอีกครั้ง: " +
            ex.message,
          confirmButtonText: "ตกลง",
        });
        console.error("Error fetching runs:", ex);
      }
    };
    fetchRuns();
  }, []);

  const handleDelete = async (id, imageUrl) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "คุณต้องการลบข้อมูลการวิ่งนี้ใช่หรือไม่?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {

          if (imageUrl && imageUrl.includes("myrun_bk")) {
            const fileName = imageUrl.split("/").pop();
            const { error: storageError } = await supabase.storage
              .from("myrun_bk")
              .remove([fileName]);

            if (storageError) {
              console.error(
                "Error deleting image from storage:",
                storageError.message
              );
            }
          }


          const { error: dbError } = await supabase
            .from("myrun_tb")
            .delete()
            .eq("id", id);

          if (dbError) throw dbError;
 
          setRuns(runs.filter((run) => run.id !== id));

          Swal.fire("ลบสำเร็จ!", "ข้อมูลการวิ่งถูกลบเรียบร้อยแล้ว", "success");
        } catch (ex) {
          Swal.fire({
            icon: "error",
            title: "เกิดข้อผิดพลาด",
            text: "เกิดข้อผิดพลาดในการลบข้อมูล กรุณาลองอีกครั้ง: " + ex.message,
            confirmButtonText: "ตกลง",
          });
          console.error("Error deleting run:", ex);
        }
      }
    });
  };


  const filteredRuns = runs.filter((run) =>
    run.run_place?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="w-8/12 mx-auto border-gray-300 p-6 shadow-md mt-10 rounded-lg">
        <h1 className="text-2xl font-bold text-center text-blue-700">
          MyRun APP (Supabase)
        </h1>
        <h1 className="text-2xl font-bold text-center text-blue-700">
          ข้อมูลบันทึกการวิ่ง
        </h1>
        <FaRunning className="block mx-auto w-20 h-20 mt-5 text-green-600" />

        {/* ปุ่มเพิ่มข้อมูลการวิ่ง */}
        <div className="my-8 flex justify-end">
          <Link
            to="/createMyrun"
            className="bg-blue-700 p-3 rounded text-white hover:bg-blue-800 mt-5 inline-block"
          >
            เพิ่มข้อมูลการวิ่ง
          </Link>
        </div>

        {/* กล่องค้นหาสถานที่วิ่ง */}
        <input
          type="text"
          placeholder="ค้นหาสถานที่วิ่ง..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded mb-4 w-full"
        />

        {/* ตารางแสดงข้อมูล */}
        <table className="w-full border border-gray-700 text-sm">
          <thead>
            <tr className="bg-gray-300">
              <th className="border border-gray-700 p-2">No.</th>
              <th className="border border-gray-700 p-2">วันที่วิ่ง</th>
              <th className="border border-gray-700 p-2">รูปที่วิ่ง</th>
              <th className="border border-gray-700 p-2">ระยะทาง (km)</th>
              <th className="border border-gray-700 p-2">สถานที่วิ่ง</th>
              <th className="border border-gray-700 p-2">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {filteredRuns.map((run, index) => {
              
              return (
                <tr key={run.id}>
                  <td className="border border-gray-700 p-2 text-center">
                    {index + 1} {/* แสดงลำดับที่ */}
                  </td>
                  <td className="border border-gray-700 p-2">
                    {run.run_date 
                      ? new Date(run.run_date).toLocaleDateString("th-TH")
                      : ""}
                  </td>
                  <td className="border border-gray-700 p-2 text-center">
                    {run.run_image_url === "" || run.run_image_url === null ? (
                      "-"
                    ) : (
                      <img
                        src={run.run_image_url}
                        alt="รูปการวิ่ง"
                        className="w-20 mx-auto"
                      />
                    )}
                  </td>
                  <td className="border border-gray-700 p-2">
                    {run.run_distance}
                  </td>
                  <td className="border border-gray-700 p-2">
                    {run.run_place} {/* ใช้ run_place จากฐานข้อมูล */}
                  </td>
                  <td className="border border-gray-700 p-2 text-center">
                    {/* ปุ่มแก้ไข */}
                    <Link
                      to="/updateMyRun"
                      state={{ runId: run.id }} 
                      className="text-green-500 underline mx-2 cursor-pointer"
                    >
                      แก้ไข
                    </Link>
                    {/* ปุ่มลบ */}
                    <button
                      onClick={() => handleDelete(run.id, run.run_image_url)}
                      className="text-red-500 underline mx-2 cursor-pointer"
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Footer />
    </div>
  );
}
