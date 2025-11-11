import React, { useEffect } from "react";
import food from "../assets/food.png";
import Footer from "./footer";
import { Link, useParams, useNavigate } from "react-router-dom"; // ✅ เพิ่ม useNavigate
import Swal from "sweetalert2";
import { supabase } from "../lib/supabaseClient";

export default function EditKinkun() {
  // สร้าง state เพื่อจัดการกับข้อมูลต่างๆ บน component
  const [Food_name, setFood_name] = React.useState("");
  const [Food_where, setFood_where] = React.useState("");
  const [Food_pay, setFood_pay] = React.useState("");
  const [Foodfile, setFoodfile] = React.useState(null); // ไฟล์รูปภาพใหม่ที่เลือก
  const [FoodPreview, setFoodPreview] = React.useState(""); // URL สำหรับแสดงตัวอย่างรูปภาพ
  const [existingImageUrl, setExistingImageUrl] = React.useState(""); // URL รูปภาพเดิมจาก DB

  // เอาข้อมูลที่ส่งต่อท้ายลิงค์ผ่าน useParams มาใช้
  const { id } = useParams();
  const navigate = useNavigate(); // ✅ เรียกใช้ useNavigate

  // ดึงข้อมูลการกินหนึ่งรายการจาก Supabase มาแสดงในฟอร์ม
  useEffect(() => {
    const fetchKinkun = async () => {
      if (!id) {
        // ✅ เพิ่มการตรวจสอบ id
        console.error("Error: ID is undefined in useEffect.");
        warningAlert("ไม่พบ ID ของข้อมูลที่ต้องการแก้ไข กรุณาลองใหม่อีกครั้ง");
        navigate("/showallkinkun"); // กลับไปหน้าแสดงผล
        return;
      }

      const { data, error } = await supabase
        .from("kinkin_tb")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        Swal.fire({
          icon: "warning",
          iconColor: "#E89E07", // ✅ ปรับเป็นสี hex ที่ถูกต้อง
          title: "เกิดข้อผิดพลาดในการดึงข้อมูลการกิน กรุณาลองใหม่อีกครั้ง",
          showConfirmButton: true,
          confirmButtonText: "ตกลง",
          confirmButtonColor: "#3085d6", // ✅ ปรับเป็นสี hex ที่ถูกต้อง
        });
        console.log("Fetch error :", error);
        navigate("/showallkinkun"); // ✅ กลับไปหน้าแสดงผลหากเกิด error
      } else {
        // เอาค่าที่ดึงมาไปเก็บไว้ที่ state
        setFood_name(data.food_name);
        setFood_where(data.food_where);
        setFood_pay(data.food_pay);
        setExistingImageUrl(data.food_image_url); // ✅ เก็บ URL รูปภาพเดิม
        setFoodPreview(data.food_image_url); // ✅ แสดงรูปภาพเดิมเป็น preview
      }
    };
    // เรียกใช้ฟังก์ชันดึงข้อมูล
    fetchKinkun();
  }, [id, navigate]); // ✅ เพิ่ม id, navigate ใน dependency array

  // สร้างฟังก์ชันเลือกรูปและแสดงรูป
  const handleSelectImageAndPreview = (e) => {
    const file = e.target.files[0];

    if (file) {
      setFoodfile(file); // ✅ ใช้ setFoodfile
      setFoodPreview(URL.createObjectURL(file)); // ✅ ใช้ setFoodPreview
    } else {
      setFoodfile(null);
      setFoodPreview(existingImageUrl); // ✅ ถ้าไม่ได้เลือกไฟล์ใหม่ ให้กลับไปแสดงรูปเดิม
    }
  };

  // สร้างฟังก์ชัน warningAlert
  const warningAlert = (msg) => {
    Swal.fire({
      icon: "warning",
      iconColor: "#E89E07", // ✅ ปรับเป็นสีที่สอดคล้องกัน
      title: msg,
      confirmButtonColor: "#3085d6", // ✅ ปรับเป็นสีที่สอดคล้องกัน
      confirmButtonText: "ตกลง",
    });
  };

  // สร้างฟังก์ชัน successAlert
  const successAlert = (msg) => {
    Swal.fire({
      icon: "success",
      iconColor: "#108723",
      title: msg,
      confirmButtonColor: "#3085d6", // ✅ ปรับเป็นสีที่สอดคล้องกัน
      confirmButtonText: "ตกลง",
    }).then(() => {
      navigate("/showallkinkun"); // ✅ ใช้ navigate และเส้นทางที่ถูกต้อง
    });
  };

  // สร้างฟังก์ชันบันทึกข้อมูลและอัปโหลดรูปไปที่ Supabase (เปลี่ยนชื่อเป็น handleSubmit)
  const handleSubmit = async (e) => {
    // ✅ เปลี่ยนชื่อฟังก์ชัน
    e.preventDefault();

    // Validate UI
    if (Food_name.trim().length === 0) {
      // ✅ ใช้ Food_name
      warningAlert("กรุณากรอก กินอะไร ?");
      return;
    } else if (Food_where.trim().length === 0) {
      // ✅ ใช้ Food_where
      warningAlert("กรุณากรอก กินที่ไหน ?");
      return;
    } else if (Food_pay === "" || isNaN(Number(Food_pay))) {
      // ✅ ใช้ Food_pay และตรวจสอบตัวเลข
      warningAlert("กรุณากรอกจำนวนเงินที่ถูกต้อง");
      return;
    }

    // ✅ เพิ่มการตรวจสอบ id ก่อนทำการอัปเดต
    if (!id) {
      console.error("Error: ID is undefined, cannot update.");
      return warningAlert(
        "ไม่พบ ID ของข้อมูลที่ต้องการแก้ไข กรุณาลองใหม่อีกครั้ง"
      );
    }

    // อัปโหลดรูปไปที่ storage บน Supabase
    // และGet URL ของรูปที่ storage ของ Supabase มาเก็บในตัวแปร
    let current_food_image_url = existingImageUrl; // ✅ เริ่มต้นด้วย URL รูปภาพเดิม

    if (Foodfile) {
      // ✅ ตรวจสอบว่ามีการเลือกรูปใหม่หรือไม่
      // ตรวจสอบก่อนว่ามีรูปภาพเดิมที่อัปโหลดไป Supabase หรือไม่ เพื่อลบรูปเก่า
      if (existingImageUrl && existingImageUrl.includes("kinkin_bk")) {
        const oldFileName = existingImageUrl.split("/").pop(); // ดึงชื่อไฟล์จาก URL
        const { error: deleteError } = await supabase.storage
          .from("kinkin_bk")
          .remove([oldFileName]);

        if (deleteError) {
          console.error("Error deleting old image:", deleteError.message);
          // ไม่ต้อง return; แค่ log error เพราะยังไงก็ต้องอัปโหลดรูปใหม่
        }
      }

      // เปลี่ยนชื่อไฟล์ใหม่
      const newFileName = Date.now() + "-" + Foodfile.name; // ✅ ใช้ Foodfile.name

      // ทำการอัปโหลดรูปใหม่
      const { error: uploadError } = await supabase.storage // ✅ ใช้ชื่อตัวแปร error ที่ไม่ซ้ำ
        .from("kinkin_bk")
        .upload(newFileName, Foodfile, {
          // ✅ ใช้ Foodfile
          cacheControl: "3600",
          upsert: false,
          contentType: Foodfile.type,
        });

      if (uploadError) {
        warningAlert("เกิดข้อผิดพลาดในการอัปโหลดรูป กรุณาลองใหม่อีกครั้ง...");
        console.error("Upload error:", uploadError);
        return;
      }

      // กรณีอัปโหลดสำเร็จต้องไป Get URL ของรูปที่ storage ของ Supabase มาเก็บในตัวแปร
      const { data: urlData } = supabase.storage // ✅ ใช้ชื่อตัวแปร data ที่ไม่ซ้ำ
        .from("kinkin_bk")
        .getPublicUrl(newFileName);

      current_food_image_url = urlData.publicUrl; // ✅ ใช้ URL รูปภาพใหม่
    }

    // บันทึกแก้ไขข้อมูลไปที่ table บน Supabase
    const { error: updateError } = await supabase // ✅ ใช้ชื่อตัวแปร error ที่ไม่ซ้ำ
      .from("kinkin_tb")
      .update({
        food_name: Food_name, // ✅ ใช้ Food_name
        food_where: Food_where, // ✅ ใช้ Food_where
        food_pay: Number(Food_pay), // ✅ ใช้ Food_pay และแปลงเป็น Number
        food_image_url: current_food_image_url, // ✅ ใช้ URL รูปภาพปัจจุบัน (ใหม่หรือเดิม)
        // updated_at: new Date().toISOString(), // ✅ คอมเมนต์ออกตามที่แก้ไขไปก่อนหน้านี้
      })
      .eq("id", id);

    if (updateError) {
      console.error("Update error:", updateError);
      warningAlert(
        "เกิดข้อผิดพลาดในการบันทึกแก้ไขข้อมูล กรุณาลองใหม่อีกครั้ง..."
      );
      return;
    }

    successAlert("บันทึกแก้ไขการกินเรียบร้อยแล้ว");

    // Redirect ไปยังหน้า ShowAllKinkun
    // (ไปเขียน redirect ที่ฟังก์ชัน successAlert ด้วย)
    // document.location.href = '/showallkinkun'; // ✅ คอมเมนต์ไว้ตามเดิม
  };

  return (
    <div>
      <div className="w-10/12 mx-auto border-gray-300 p-6 shadow-md mt-20 rounded-lg">
        <h1 className="text-2xl font-bold text-center text-blue-700">
          Kinkun APP (Supabase)
        </h1>

        <h1 className="text-2xl font-bold text-center text-blue-700">
          แก้ไขข้อมูลการกิน
        </h1>

        <img src={food} alt="กินกัน" className="block mx-auto w-20 mt-5 mb-5" />

        <form onSubmit={handleSubmit}>
          {" "}
          {/* ✅ ใช้ handleSubmit */}
          <div>
            <label>กินอะไร ?</label>
            <input
              value={Food_name} // ✅ ใช้ Food_name
              onChange={(e) => setFood_name(e.target.value)}
              placeholder="เช่น Pizza, KFC, ...."
              type="text"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>กินที่ไหน ?</label>
            <input
              value={Food_where} // ✅ ใช้ Food_where
              onChange={(e) => setFood_where(e.target.value)}
              placeholder="เช่น KFC หนองแขม, Pizza หน้ามอเอเชีย, ...."
              type="text"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>กินไปเท่าไหร่ ?</label>
            <input
              value={Food_pay} // ✅ ใช้ Food_pay
              onChange={(e) => setFood_pay(e.target.value)}
              placeholder="เช่น 100, 299.50, ...."
              type="number"
              className="border border-gray-400 w-full p-2 mt-1 rounded"
            />
          </div>
          <div className="mt-3">
            <label>รูปกิน ?</label>
            <input
              onChange={handleSelectImageAndPreview}
              type="file"
              className="hidden"
              id="imageSelect"
              accept="image/*"
            />
            <label
              htmlFor="imageSelect"
              className="py-2 px-4 bg-blue-500 hover:bg-blue-700 cursor-pointer
                              text-white rounded block w-30 text-center"
            >
              เลือกรูป
            </label>
            <div className="mt-3">
              {FoodPreview && (
                <img src={FoodPreview} alt="รูปกิน" className="w-30" />
              )}{" "}
              {/* ✅ ใช้ FoodPreview */}
            </div>
          </div>
          <div className="mt-4">
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-700 cursor-pointer
                                p-2 text-white rounded"
            >
              บันทึกแก้ไขการกิน
            </button>
          </div>
        </form>

        <div className="text-center mt-4">
          <Link to="/showallkinkun" className="hover:text-blue-700">
            {" "}
            {/* ✅ แก้ไขเส้นทาง Link */}
            กลับไปหน้าแสดงข้อมูลการกิน
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
