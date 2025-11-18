import React, { useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import runningLogo from "../assets/run.png"; 
import Footer from "./footer";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { supabase } from "../lib/supabaseClient";

export default function CreateMyRun() {
  const [run_date, setRun_date] = useState("");
  const [run_place, setRun_place] = useState("");
  const [run_distance, setRun_distance] = useState("");
  const [runFile, setRunFile] = useState(null);
  const [runPreview, setRunPreview] = useState("");
  const navigate = useNavigate();

  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRunFile(file);
      setRunPreview(URL.createObjectURL(file));
    } else {
      setRunFile(null);
      setRunPreview("");
    }
  };

  const warningAlert = (msg) => {
    Swal.fire({
      icon: "warning",
      iconColor: "orange",
      title: msg,
      confirmButtonColor: "#3085d6",
      confirmButtonText: "ตกลง",
    });
  };

  const successAlert = (msg) => {
    Swal.fire({
      icon: "success",
      iconColor: "green",
      title: msg,
      showConfirmButton: false,
      timer: 1500,
    }).then(() => {
      navigate("/showAllMyRun");
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (run_date.trim().length === 0) {
      return warningAlert("กรุณาป้อนวันวิ่ง");
    }
    if (run_distance.trim() === "" || isNaN(Number(run_distance))) {
      return warningAlert("กรุณาป้อนระยะทางเป็นตัวเลข");
    }
    if (run_place.trim().length === 0) {

      return warningAlert("กรุณาป้อนสถานที่วิ่ง");
    }
    if (!runFile) {
      return warningAlert("กรุณาเลือกรูปภาพ");
    }

    let run_image_url = "";
    const newFileName = `${Date.now()}-${runFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from("myrun_bk")
      .upload(newFileName, runFile, {
     
        cacheControl: "3600",
        upsert: false,
        contentType: runFile.type,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return warningAlert(
        "เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ: " + uploadError.message
      );
    }

    const { data: urlData } = supabase.storage
      .from("myrun_bk")
      .getPublicUrl(newFileName);

    run_image_url = urlData.publicUrl;

    const { error: insertError } = await supabase.from("myrun_tb").insert([
      {
        run_date: run_date,
        run_place: run_place,
        run_distance: Number(run_distance),
        run_image_url: run_image_url,
      },
    ]);

    if (insertError) {
      console.error("Insert error:", insertError);
      warningAlert(
        "เกิดข้อผิดพลาดในการเพิ่มข้อมูลการวิ่ง: " + insertError.message
      );
      return;
    }

    successAlert("บันทึกข้อมูลการวิ่งเรียบร้อยแล้ว");
  };

  return (
    <div>
      <div className="w-5/12 mx-auto border-gray-300 p-6 shadow-md rounded-lg flex flex-col items-center">
        {}
        <img src={runningLogo} alt="RUNNING" className="block mx-auto w-40" />
        <h2 className="text-xl font-bold mt-2">FLASH RUN</h2>

        <h1 className="text-4xl font-bold text-center text-black mt-5">
          เพิ่มข้อมูลการวิ่งของฉัน
        </h1>
        <form onSubmit={handleSubmit} className="w-full mt-5">
        
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">
              ป้อนวันวิ่ง
            </label>
            <input
              type="date"
              value={run_date}
              onChange={(e) => setRun_date(e.target.value)}
              placeholder="mm/dd/yyyy"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>

      
          <div className="mt-3">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              ระยะทางวิ่ง
            </label>
            <input
              type="number"
              step="any"
              value={run_distance}
              onChange={(e) => setRun_distance(e.target.value)}
              placeholder="ระยะทางวิ่ง"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>


          <div className="mt-3">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              สถานที่วิ่ง
            </label>
            <input
              type="text"
              value={run_place} 
              onChange={(e) => setRun_place(e.target.value)}
              placeholder="สถานที่วิ่ง"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>

          <div className="mt-5 flex flex-col items-center">
            <h2 className="text-xl font-bold mt-2">RUNNING</h2>
            <input
              onChange={handleSelectImageAndPreview}
              type="file"
              id="selectImage"
              className="hidden"
              accept="image/*"
            />
            <label
              htmlFor="selectImage"
              className="py-2 px-4 bg-green-600 hover:bg-green-700 cursor-pointer
              text-white rounded text-center block w-full max-w-xs mt-5 flex items-center justify-center gap-2"
            >
              <FaCloudUploadAlt className="text-xl" /> SELECT FILE UPLOAD
            </label>
            {runPreview && (
              <img
                src={runPreview}
                alt="รูปตัวอย่างการวิ่ง"
                className="block mx-auto w-40 mt-5 mb-5 rounded-lg shadow"
              />
            )}
          </div>

          
          <button
            type="submit"
            className="bg-blue-800 w-full hover:bg-blue-900 text-white
            py-3 px-6 rounded mt-5 mx-auto block cursor-pointer"
          >
            บันทึกการวิ่ง
          </button>

       
          <div className="text-center mt-4 text-red-500 hover:text-red-700">
            <Link to="/showAllMyRun" className="hover:underline">
              กลับไปหน้าการวิ่งของฉัน
            </Link>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
